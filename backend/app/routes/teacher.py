from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..dependencies import get_db
from .auth import get_current_user

router = APIRouter(prefix="/teacher", tags=["teacher"])

def assert_teacher(current_user: models.User):
    if current_user.role != "teacher":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Requires teacher privileges",
        )

@router.post("/problems", response_model=schemas.ProblemRead)
def create_problem(
    problem: schemas.ProblemCreate, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    assert_teacher(current_user)

    db_problem = models.Problem(
        title=problem.title,
        description=problem.description,
        difficulty=problem.difficulty,
        tags=",".join(problem.tags),
        constraints=problem.constraints,
        author_id=current_user.id
    )
    db.add(db_problem)
    db.commit()
    db.refresh(db_problem)
    
    # Needs a separate endpoint for test cases, or we map it here. Let's just create problem for now.
    return db_problem

@router.post("/problems/{problem_id}/testcases", response_model=schemas.TestCaseCreate)
def add_testcase(
    problem_id: int,
    tc: schemas.TestCaseCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assert_teacher(current_user)
    
    problem = db.query(models.Problem).filter(models.Problem.id == problem_id).first()
    if not problem or problem.author_id != current_user.id:
         raise HTTPException(status_code=404, detail="Problem not found or not owned by you")
         
    db_tc = models.TestCase(
        problem_id=problem.id,
        input_data=tc.input_data,
        expected_output=tc.expected_output,
        is_hidden=tc.is_hidden,
    )
    db.add(db_tc)
    db.commit()
    return tc

@router.get("/students")
def get_students_progress(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assert_teacher(current_user)
    
    # Get all students in the same organization
    students = db.query(models.User).filter(
        models.User.organization_id == current_user.organization_id,
        models.User.role == "student"
    ).all()
    
    response = []
    for st in students:
        submissions = db.query(models.Submission).filter(models.Submission.user_id == st.id).all()
        passed_submissions = [s for s in submissions if s.verdict == "CORRECT"]
        response.append({
            "student_id": st.id,
            "name": st.name,
            "email": st.email,
            "total_submissions": len(submissions),
            "passed_submissions": len(passed_submissions)
        })
        
    return response

@router.get("/students/{student_id}/submissions")
def get_student_submissions(
    student_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assert_teacher(current_user)
    
    # Confirm student is in teacher's org
    student = db.query(models.User).filter(
        models.User.id == student_id,
        models.User.organization_id == current_user.organization_id
    ).first()
    
    if not student:
        raise HTTPException(status_code=404, detail="Student not found in your organization")
        
    submissions = db.query(models.Submission).filter(
        models.Submission.user_id == student.id
    ).order_by(models.Submission.created_at.desc()).all()
    
    return [
        {
            "id": s.id,
            "problem_id": s.problem_id,
            "verdict": s.verdict,
            "created_at": s.created_at,
            "language": s.language
        } for s in submissions
    ]
