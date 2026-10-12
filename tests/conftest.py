"""Pytest fixtures for Price Tracker tests."""
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from src.database.models import Base


@pytest.fixture
def db_engine():
    """In-memory SQLite engine shared across a test."""
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db_session(db_engine):
    """Database session scoped to a single test."""
    Session = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    session = Session()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def sample_product_data():
    return {
        "name": "Test Product",
        "url": "https://example.com/product",
        "css_selector": ".price",
        "target_price": 99.99,
        "currency": "€",
    }
