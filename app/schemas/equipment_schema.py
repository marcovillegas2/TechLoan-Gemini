from pydantic import BaseModel, Field

class EquipmentCreate(BaseModel):
    name: str = Field(..., min_length=1, description="Nombre o modelo del equipo")
    type: str = Field(..., min_length=1, description="Categoría del equipo (ej. Laptop, Proyector)")
    serial_number: str = Field(..., min_length=1, description="Número de serie único de fábrica")

class EquipmentResponse(BaseModel):
    id: int
    name: str
    type: str
    serial_number: str
    status: str

    class Config:
        from_attributes = True