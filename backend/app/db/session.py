from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from backend.app.config import settings
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

Base = declarative_base()
engine = None
SessionLocal = None

# Attempt to connect to PostgreSQL. If it fails, fall back to SQLite.
try:
    if settings.DATABASE_URL.startswith("postgresql"):
        logger.info(f"Connecting to PostgreSQL: {settings.DATABASE_URL.split('@')[-1]}")
        engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
        # Verify connection
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("Successfully connected to PostgreSQL")
    else:
        raise ValueError("Non-PostgreSQL URL configured")
except Exception as e:
    logger.warning(f"Failed to connect to PostgreSQL: {e}. Falling back to SQLite: {settings.SQLITE_DATABASE_URL}")
    engine = create_engine(
        settings.SQLITE_DATABASE_URL, 
        connect_args={"check_same_thread": False}
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
