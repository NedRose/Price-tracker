"""SQLAlchemy 2.0 ORM models for Price Tracker."""
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def get_utc_now() -> datetime:
    """Return timezone-aware or UTC naive datetime."""
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""
    pass


class Product(Base):
    """Product model to track URLs and CSS selectors for price extraction."""

    __tablename__ = "products"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    url: Mapped[str] = mapped_column(String(2048), nullable=False)
    css_selector: Mapped[str] = mapped_column(String(1024), nullable=False)
    current_price: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    target_price: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    currency: Mapped[str] = mapped_column(String(10), default="€", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=get_utc_now, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=get_utc_now, onupdate=get_utc_now, nullable=False
    )

    # Relationships with cascade delete
    price_records: Mapped[List["PriceRecord"]] = relationship(
        "PriceRecord",
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="PriceRecord.scraped_at.desc()",
    )
    scrape_logs: Mapped[List["ScrapeLog"]] = relationship(
        "ScrapeLog",
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="ScrapeLog.timestamp.desc()",
    )

    def __repr__(self) -> str:
        return f"<Product(id={self.id}, name='{self.name}', current_price={self.current_price})>"


class PriceRecord(Base):
    """Historical price entry scraped for a product."""

    __tablename__ = "price_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True
    )
    price: Mapped[float] = mapped_column(Float, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="€", nullable=False)
    scraped_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=get_utc_now, nullable=False, index=True
    )

    product: Mapped["Product"] = relationship("Product", back_populates="price_records")

    def __repr__(self) -> str:
        return f"<PriceRecord(id={self.id}, product_id={self.product_id}, price={self.price}, scraped_at='{self.scraped_at}')>"


class ScrapeLog(Base):
    """Log entry detailing scrape attempts, statuses, and performance."""

    __tablename__ = "scrape_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True
    )
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # 'success' or 'error'
    error_message: Mapped[Optional[str]] = mapped_column(String(1024), nullable=True)
    response_time_ms: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=get_utc_now, nullable=False, index=True
    )

    product: Mapped["Product"] = relationship("Product", back_populates="scrape_logs")

    def __repr__(self) -> str:
        return f"<ScrapeLog(id={self.id}, product_id={self.product_id}, status='{self.status}', timestamp='{self.timestamp}')>"
