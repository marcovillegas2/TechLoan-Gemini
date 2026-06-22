from sqlalchemy import Column, Integer, String
# Nota: Se asume que Base está definido en app/database/base.py
from app.database.base import Base

class Equipment(Base):
    __tablename__ = "equipments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)
    serial_number = Column(String, unique=True, nullable=False, index=True)
    status = Column(String, default="Disponible")