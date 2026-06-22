from sqlalchemy.orm import Session
from app.models.equipment_model import Equipment
from app.schemas.equipment_schema import EquipmentCreate

class EquipmentRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_serial_number(self, serial_number: str) -> Equipment | None:
        return self.db.query(Equipment).filter(Equipment.serial_number == serial_number).first()

    def create(self, equipment_data: EquipmentCreate) -> Equipment:
        db_equipment = Equipment(
            name=equipment_data.name,
            type=equipment_data.type,
            serial_number=equipment_data.serial_number
        )
        self.db.add(db_equipment)
        self.db.commit()
        self.db.refresh(db_equipment)
        return db_equipment