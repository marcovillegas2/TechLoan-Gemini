import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker
from datetime import date, timedelta
from main import app
from database import Base, get_db

from app.models.equipment import Equipment
from app.models.borrower import Borrower
from app.models.loan import Loan
from app.controllers.dashboard_controller import router as dashboard_router

# Evitar duplicar el registro si ya existe
if dashboard_router not in app.router.routes:
    app.include_router(dashboard_router)

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}, poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


def _seed_data(db):
    eq1 = Equipment(code="E1", name="Laptop A", category="PC", status="DISPONIBLE")
    eq2 = Equipment(code="E2", name="Laptop B", category="PC", status="PRESTADO")
    eq3 = Equipment(code="E3", name="Mouse", category="Acc", status="PRESTADO")

    b1 = Borrower(dni="111", full_name="Juan", email="j@t.com", phone="1", department="IT")
    b2 = Borrower(dni="222", full_name="Ana", email="a@t.com", phone="2", department="HR")

    db.add_all([eq1, eq2, eq3, b1, b2])
    db.commit()

    today = date.today()
    # Préstamo activo, no vencido
    loan1 = Loan(equipment_id=eq2.id, borrower_id=b1.id, loan_date=today, due_date=today + timedelta(days=5),
                 status="ACTIVO")
    # Préstamo activo, vencido (due_date pasado)
    loan2 = Loan(equipment_id=eq3.id, borrower_id=b2.id, loan_date=today - timedelta(days=10),
                 due_date=today - timedelta(days=2), status="ACTIVO")

    db.add_all([loan1, loan2])
    db.commit()


def test_td1_obtener_resumen_con_datos():
    db = TestingSessionLocal()
    _seed_data(db)
    db.close()

    response = client.get("/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["total_equipment"] == 3
    assert data["available_equipment"] == 1
    assert data["loaned_equipment"] == 2
    assert data["overdue_loans"] == 1
    assert data["overdue_borrowers"] == 1


def test_td2_obtener_resumen_sin_datos():
    response = client.get("/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["total_equipment"] == 0
    assert data["overdue_loans"] == 0


def test_td3_obtener_usuarios_vencidos():
    db = TestingSessionLocal()
    _seed_data(db)
    db.close()

    response = client.get("/dashboard/overdue-users")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["borrower_name"] == "Ana"
    assert data[0]["equipment_name"] == "Mouse"
    assert data[0]["days_overdue"] == 2


def test_td4_obtener_usuarios_vencidos_sin_datos():
    response = client.get("/dashboard/overdue-users")
    assert response.status_code == 200
    assert response.json() == []


def test_td5_obtener_datos_graficos():
    db = TestingSessionLocal()
    _seed_data(db)
    db.close()

    response = client.get("/dashboard/charts")
    assert response.status_code == 200
    data = response.json()
    assert data["equipment_distribution"]["DISPONIBLE"] == 1
    assert data["equipment_distribution"]["PRESTADO"] == 2
    assert data["loan_distribution"]["ACTIVO"] == 2
    assert data["loan_distribution"]["DEVUELTO"] == 0