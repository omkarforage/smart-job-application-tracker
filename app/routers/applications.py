from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User, JobApplication
from app.schemas import ApplicationCreate, ApplicationUpdate, ApplicationOut, DashboardStats

router = APIRouter(prefix="/api/applications", tags=["Job Applications"])


@router.post("", response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
def create_application(
    payload: ApplicationCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    item = JobApplication(**payload.model_dump(), user_id=user.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("", response_model=list[ApplicationOut])
def list_applications(
    search: Optional[str] = Query(default=None, max_length=100),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = db.query(JobApplication).filter(JobApplication.user_id == user.id)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (JobApplication.company_name.ilike(term)) |
            (JobApplication.job_title.ilike(term))
        )
    if status_filter:
        query = query.filter(JobApplication.status == status_filter)
    return query.order_by(JobApplication.applied_date.desc()).offset(skip).limit(limit).all()


@router.get("/stats", response_model=DashboardStats)
def dashboard_stats(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    rows = db.query(JobApplication.status, func.count(JobApplication.id)).filter(
        JobApplication.user_id == user.id
    ).group_by(JobApplication.status).all()
    counts = {name: count for name, count in rows}
    return DashboardStats(
        total=sum(counts.values()),
        applied=counts.get("Applied", 0),
        interviews=counts.get("Interview", 0),
        selected=counts.get("Selected", 0),
        rejected=counts.get("Rejected", 0),
    )


@router.get("/{application_id}", response_model=ApplicationOut)
def get_application(
    application_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    item = db.query(JobApplication).filter(
        JobApplication.id == application_id,
        JobApplication.user_id == user.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Application not found")
    return item


@router.put("/{application_id}", response_model=ApplicationOut)
def update_application(
    application_id: int,
    payload: ApplicationUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    item = db.query(JobApplication).filter(
        JobApplication.id == application_id,
        JobApplication.user_id == user.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Application not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    item = db.query(JobApplication).filter(
        JobApplication.id == application_id,
        JobApplication.user_id == user.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(item)
    db.commit()
    return None
