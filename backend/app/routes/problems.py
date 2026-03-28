from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..dependencies import get_db

router = APIRouter(prefix="/problems", tags=["problems"])


@router.post("/", response_model=schemas.ProblemRead)
def create_problem(problem: schemas.ProblemCreate, db: Session = Depends(get_db)):
    db_problem = models.Problem(
        title=problem.title,
        description=problem.description,
        difficulty=problem.difficulty,
        tags=",".join(problem.tags),
        constraints=problem.constraints,
    )
    db.add(db_problem)
    db.commit()
    db.refresh(db_problem)
    
    # Needs to be dict to pass Pydantic validation for List[str] since DB returns str
    db_problem.tags = db_problem.tags.split(",") if db_problem.tags else []
    return db_problem


@router.get("/", response_model=List[schemas.ProblemRead])
def list_problems(db: Session = Depends(get_db)):
    items = db.query(models.Problem).all()
    for p in items:
        p.tags = p.tags.split(",") if p.tags else []
    return items
