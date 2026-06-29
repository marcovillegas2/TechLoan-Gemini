from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from app.models.equipment import Equipment
from app.models.borrower import Borrower
from app.models.loan import Loan


def get_summary(db: Session) -> dict:
    today = date.today()

    total_equipment = db.query(Equipment).count()
    available_equipment = db.query(Equipment).filter(Equipment.status == "DISPONIBLE").count()
    loaned_equipment = db.query(Equipment).filter(Equipment.status == "PRESTADO").count()

    overdue_loans = db.query(Loan).filter(Loan.due_date < today, Loan.return_date.is_(None)).count()
    overdue_borrowers = db.query(Loan.borrower_id).filter(Loan.due_date < today,
                                                          Loan.return_date.is_(None)).distinct().count()

    return {
        "total_equipment": total_equipment,
        "available_equipment": available_equipment,
        "loaned_equipment": loaned_equipment,
        "overdue_loans": overdue_loans,
        "overdue_borrowers": overdue_borrowers
    }


def get_charts_data(db: Session) -> dict:
    # Distribución de equipos
    equipment_distribution = {
        "DISPONIBLE": db.query(Equipment).filter(Equipment.status == "DISPONIBLE").count(),
        "PRESTADO": db.query(Equipment).filter(Equipment.status == "PRESTADO").count()
    }

    # Distribución de préstamos
    loan_distribution = {
        "ACTIVO": db.query(Loan).filter(Loan.status == "ACTIVO").count(),
        "DEVUELTO": db.query(Loan).filter(Loan.status == "DEVUELTO").count(),
        "VENCIDO": db.query(Loan).filter(Loan.status == "VENCIDO").count()
    }

    return {
        "equipment_distribution": equipment_distribution,
        "loan_distribution": loan_distribution
    }


def get_overdue_users(db: Session) -> list:
    today = date.today()
    overdue_records = (
        db.query(Loan, Borrower, Equipment)
        .join(Borrower, Loan.borrower_id == Borrower.id)
        .join(Equipment, Loan.equipment_id == Equipment.id)
        .filter(Loan.due_date < today, Loan.return_date.is_(None))
        .all()
    )

    result = []
    for loan, borrower, equipment in overdue_records:
        days_overdue = (today - loan.due_date).days
        result.append({
            "borrower_name": borrower.full_name,
            "dni": borrower.dni,
            "equipment_name": equipment.name,
            "due_date": loan.due_date.isoformat(),
            "days_overdue": days_overdue,
            "status": loan.status
        })

    return result