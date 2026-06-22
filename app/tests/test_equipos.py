import pytest
from unittest.mock import MagicMock
from fastapi import HTTPException
from app.services.equipment_service import EquipmentService
from app.schemas.equipment_schema import EquipmentCreate
from app.models.equipment_model import Equipment


def test_register_equipment_success():
    # Arrange (Preparar)
    mock_repository = MagicMock()
    mock_repository.get_by_serial_number.return_value = None

    equipment_input = EquipmentCreate(name="Laptop Dell Vostro", type="Laptop", serial_number="DELL12345")
    expected_equipment = Equipment(id=1, name="Laptop Dell Vostro", type="Laptop", serial_number="DELL12345",
                                   status="Disponible")
    mock_repository.create.return_value = expected_equipment

    service = EquipmentService(mock_repository)

    # Act (Actuar)
    result = service.register_equipment(equipment_input)

    # Assert (Verificar)
    assert result.id == 1
    assert result.name == "Laptop Dell Vostro"
    assert result.serial_number == "DELL12345"
    assert result.status == "Disponible"
    mock_repository.get_by_serial_number.assert_called_once_with("DELL12345")
    mock_repository.create.assert_called_once_with(equipment_input)


def test_register_equipment_duplicate_serial_number_raises_exception():
    # Arrange (Preparar)
    mock_repository = MagicMock()
    # Forzar a que el repositorio encuentre un equipo existente con ese número de serie
    existing_equipment = Equipment(id=1, name="Laptop Antigua", type="Laptop", serial_number="DELL12345")
    mock_repository.get_by_serial_number.return_value = existing_equipment

    equipment_input = EquipmentCreate(name="Laptop Dell Vostro", type="Laptop", serial_number="DELL12345")
    service = EquipmentService(mock_repository)

    # Act & Assert (Actuar y Verificar excepción)
    with pytest.raises(HTTPException) as exc_info:
        service.register_equipment(equipment_input)

    assert exc_info.value.status_code == 400
    assert "ya se encuentra registrado" in exc_info.value.detail
    mock_repository.create.assert_not_called()