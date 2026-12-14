"""Database engine and session management."""
import logging
from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from src.config import settings
from src.database.models import Base

logger = logging.getLogger(__name__)


def get_engine(url: str | None = None) -> Engine:
    """Create and return a SQLAlchemy engine.

    Args:
        url: Database connection URL. Defaults to settings.database_url if None.

    Returns:
        SQLAlchemy Engine instance.
    """
    db_url = url or settings.database_url
    connect_args = {}
    if db_url.startswith("sqlite"):
        connect_args["check_same_thread"] = False

    return create_engine(
        db_url,
        echo=False,
        connect_args=connect_args,
    )


engine: Engine = get_engine()

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

_default_db_initialized = False


def init_db(target_engine: Engine | None = None) -> None:
    """Create all tables defined in models if they do not exist.

    Args:
        target_engine: SQLAlchemy Engine to use. Defaults to the global engine.
    """
    global _default_db_initialized
    eng = target_engine or engine
    logger.info("Initializing database tables...")
    Base.metadata.create_all(bind=eng)
    if target_engine is None:
        _default_db_initialized = True
    logger.info("Database tables initialized successfully.")


def get_db() -> Generator[Session, None, None]:
    """Dependency generator that yields a database session and closes it on exit.

    Yields:
        Session: Active SQLAlchemy database session.
    """
    if not _default_db_initialized:
        init_db()
    db: Session = SessionLocal()
    try:
        yield db
    finally:
        db.close()
