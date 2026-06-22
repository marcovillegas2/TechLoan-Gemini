from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from app.controllers.equipment_controller import router as equipment_router
from app.database.connection import engine
from app.database.base import Base
import app.models.equipment_model  # Asegura la carga del modelo para la creación de la tabla

# Crear automáticamente la tabla en la base de datos SQLite al arrancar
Base.metadata.create_all(bind=engine)

app = FastAPI(title="TechLoan - Sistema de Préstamo de Equipos Tecnológicos")

# Registro del controlador de equipos
app.include_router(equipment_router)

# Servir los archivos estáticos del frontend (HTML, CSS, JS)
app.mount("/frontend", StaticFiles(directory="frontend"), name="frontend")

@app.get("/")
def read_root():
    return {
        "message": "API de TechLoan funcionando correctamente.",
        "formulario_url": "http://127.0.0.1:8000/frontend/html/equipos.html"
    }