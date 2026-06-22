from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "sqlite:///./techloan.db"

# Configuración del motor de SQLite
engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)

# Fábrica de sesiones locales
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Generador de sesiones para la inyección de dependencias en los controladores
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()