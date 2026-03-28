from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
from .. import models, schemas
from ..dependencies import get_db
from ..services.sandbox import run_in_sandbox
from .auth import get_current_user

router = APIRouter(prefix="/submissions", tags=["submissions"])


@router.post("/run", response_model=schemas.RunResult)
def run_code(payload: schemas.RunRequest):
    stdout, stderr, rc = run_in_sandbox(payload.source_code, payload.language, payload.stdin)
    return schemas.RunResult(stdout=stdout, stderr=stderr, exit_code=rc)


@router.post("/", response_model=schemas.SubmissionResult)
def submit_code(payload: schemas.SubmissionCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user.id

    problem = db.query(models.Problem).filter(models.Problem.id == payload.problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    testcases: List[models.TestCase] = db.query(models.TestCase).filter(
        models.TestCase.problem_id == problem.id
    ).all()

    if not testcases:
        raise HTTPException(status_code=400, detail="No test cases configured")

    overall_verdict = "CORRECT"
    results: List[schemas.TestCaseResult] = []

    submission = models.Submission(
        user_id=user_id,
        problem_id=problem.id,
        language=payload.language,
        source_code=payload.source_code,
        verdict="PENDING",
        raw_log="",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    for tc in testcases:
        stdout, stderr, rc = run_in_sandbox(payload.source_code, payload.language, tc.input_data)
        
        passed = False
        if rc == 124:
            error_category = "TIME_LIMIT_EXCEEDED"
        elif "MemoryError" in stderr:
            error_category = "MEMORY_LIMIT_EXCEEDED"
        elif rc != 0:
            error_category = "RUNTIME_ERROR"
        else:
            if stdout.strip() == tc.expected_output.strip():
                passed = True
                error_category = "CORRECT"
            else:
                error_category = "WRONG_ANSWER"

        if not passed and overall_verdict == "CORRECT":
            overall_verdict = error_category

        # Save test result into db
        test_result = models.TestResult(
            submission_id=submission.id,
            testcase_id=tc.id,
            passed=passed,
            actual_output=stdout,
        )
        db.add(test_result)

        results.append(
            schemas.TestCaseResult(
                testcase_id=tc.id,
                passed=passed,
                input_data_visible=None if tc.is_hidden else tc.input_data,
                expected_output_visible=None if tc.is_hidden else tc.expected_output,
                actual_output=stdout,
            )
        )

    submission.verdict = overall_verdict
    db.commit()
    
    # Badge Granting Logic
    if overall_verdict == "CORRECT":
        badge_name = f"Solved: {problem.title}"
        existing_badge = db.query(models.Badge).filter(
            models.Badge.user_id == user_id, 
            models.Badge.name == badge_name
        ).first()
        
        if not existing_badge:
            new_badge = models.Badge(
                user_id=user_id,
                name=badge_name,
                created_at=datetime.utcnow().isoformat()
            )
            db.add(new_badge)
            db.commit()

    return schemas.SubmissionResult(
        submission_id=submission.id,
        verdict=overall_verdict,
        results=results,
    )


@router.get("/{submission_id}", response_model=schemas.SubmissionResult)
def get_submission(submission_id: int, db: Session = Depends(get_db)):
    submission = db.query(models.Submission).filter(models.Submission.id == submission_id).first()
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")

    results_db = db.query(models.TestResult).filter(models.TestResult.submission_id == submission.id).all()
    results = []

    for res in results_db:
        tc = db.query(models.TestCase).filter(models.TestCase.id == res.testcase_id).first()
        results.append(
            schemas.TestCaseResult(
                testcase_id=res.testcase_id,
                passed=res.passed,
                input_data_visible=None if (tc and tc.is_hidden) else (tc.input_data if tc else None),
                expected_output_visible=None if (tc and tc.is_hidden) else (tc.expected_output if tc else None),
                actual_output=res.actual_output,
            )
        )

    return schemas.SubmissionResult(
        submission_id=submission.id,
        verdict=submission.verdict,
        results=results,
    )
