from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.schemas.equipment_schema import EquipmentCreate, EquipmentResponse
from app.repositories.equipment_repository import EquipmentRepository
from app.services.equipment_service import EquipmentService
# Nota: Se asume que get_db está definido en app/database/connection.py
from app.database.connection import get_db

router = APIRouter(prefix="/equipos", tags=["Equipos"])

@router.post("/", response_model=EquipmentResponse, status_code=status.HTTP_201_CREATED)
def create_equipment(equipment: EquipmentCreate, db: Session = Depends(get_db)):
    repository = EquipmentRepository(db)
    service = EquipmentService(repository)
    return service.register_equipment(equipment)