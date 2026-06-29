from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from database import get_db
from app.services import dashboard_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary", status_code=status.HTTP_200_OK)
def get_dashboard_summary(db: Session = Depends(get_db)):
    return dashboard_service.get_summary(db)

@router.get("/charts", status_code=status.HTTP_200_OK)
def get_dashboard_charts(db: Session = Depends(get_db)):
    return dashboard_service.get_charts_data(db)

@router.get("/overdue-users", status_code=status.HTTP_200_OK)
def get_dashboard_overdue_users(db: Session = Depends(get_db)):
    return dashboard_service.get_overdue_users(db)