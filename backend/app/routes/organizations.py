from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from .. import models, schemas
from ..dependencies import get_db

router = APIRouter(prefix="/organizations", tags=["organizations"])

@router.post("/", response_model=schemas.OrganizationRead)
def create_organization(org: schemas.OrganizationCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Organization).filter(models.Organization.name == org.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Organization already exists")
    db_org = models.Organization(name=org.name, created_at=datetime.utcnow().isoformat())
    db.add(db_org)
    db.commit()
    db.refresh(db_org)
    return db_org

@router.get("/", response_model=list[schemas.OrganizationRead])
def get_organizations(db: Session = Depends(get_db)):
    orgs = db.query(models.Organization).all()
    return orgs
