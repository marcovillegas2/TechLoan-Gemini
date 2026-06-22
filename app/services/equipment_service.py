from fastapi import HTTPException, status
from app.repositories.equipment_repository import EquipmentRepository
from app.schemas.equipment_schema import EquipmentCreate
from app.models.equipment_model import Equipment


class EquipmentService:
    def __init__(self, repository: EquipmentRepository):
        self.repository = repository

    def register_equipment(self, equipment_data: EquipmentCreate) -> Equipment:
        # Validación de negocio: El número de serie debe ser único
        existing_equipment = self.repository.get_by_serial_number(equipment_data.serial_number)
        if existing_equipment:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El número de serie ya se encuentra registrado en el sistema."
            )

        return self.repository.create(equipment_data)