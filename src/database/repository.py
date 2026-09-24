"""Repository patterns for database interactions using SQLAlchemy 2.0 select syntax."""
import logging
from datetime import datetime
from typing import Any, List, Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from src.database.models import PriceRecord, Product, ScrapeLog

logger = logging.getLogger(__name__)


class ProductRepository:
    """Repository handling CRUD operations for Product entities."""

    @staticmethod
    def create(
        db: Session,
        name: Optional[str],
        url: str,
        css_selector: str,
        target_price: Optional[float] = None,
        currency: str = "€",
    ) -> Product:
        """Create and persist a new Product.

        Args:
            db: Database session.
            name: Product name/title.
            url: URL to scrape product price from.
            css_selector: CSS selector identifying the price element.
            target_price: Optional threshold price for notifications/alerts.
            currency: Currency symbol, defaults to '€'.

        Returns:
            The created Product instance.
        """
        product = Product(
            name=name,
            url=url,
            css_selector=css_selector,
            target_price=target_price,
            currency=currency,
        )
        db.add(product)
        db.commit()
        db.refresh(product)
        logger.info("Created product id=%s name='%s'", product.id, product.name)
        return product

    @staticmethod
    def get_by_id(db: Session, product_id: int) -> Optional[Product]:
        """Retrieve a product by its primary key.

        Args:
            db: Database session.
            product_id: ID of the product.

        Returns:
            Product instance if found, None otherwise.
        """
        stmt = select(Product).where(Product.id == product_id)
        return db.scalars(stmt).first()

    @staticmethod
    def get_all(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        active_only: bool = False,
    ) -> List[Product]:
        """Retrieve a list of products with pagination and optional active filter.

        Args:
            db: Database session.
            skip: Number of records to skip.
            limit: Maximum number of records to return.
            active_only: If True, only returns records with is_active=True.

        Returns:
            List of Product instances.
        """
        stmt = select(Product)
        if active_only:
            stmt = stmt.where(Product.is_active.is_(True))
        stmt = stmt.offset(skip).limit(limit)
        return list(db.scalars(stmt).all())

    @staticmethod
    def update(db: Session, product_id: int, **kwargs: Any) -> Optional[Product]:
        """Update fields of an existing product.

        Args:
            db: Database session.
            product_id: Product ID to update.
            **kwargs: Field names and values to update.

        Returns:
            Updated Product instance or None if not found.
        """
        product = ProductRepository.get_by_id(db, product_id)
        if not product:
            logger.warning("Product id=%s not found for update", product_id)
            return None

        for key, value in kwargs.items():
            if hasattr(product, key):
                setattr(product, key, value)
            else:
                logger.warning("Attribute '%s' does not exist on Product", key)

        db.commit()
        db.refresh(product)
        logger.info("Updated product id=%s fields=%s", product_id, list(kwargs.keys()))
        return product

    @staticmethod
    def delete(db: Session, product_id: int) -> bool:
        """Delete a product by ID.

        Args:
            db: Database session.
            product_id: Product ID to delete.

        Returns:
            True if deleted, False if product did not exist.
        """
        product = ProductRepository.get_by_id(db, product_id)
        if not product:
            logger.warning("Product id=%s not found for deletion", product_id)
            return False

        db.delete(product)
        db.commit()
        logger.info("Deleted product id=%s", product_id)
        return True

    @staticmethod
    def toggle_active(db: Session, product_id: int) -> Optional[Product]:
        """Toggle the active status of a product.

        Args:
            db: Database session.
            product_id: Product ID to toggle.

        Returns:
            Updated Product instance or None if not found.
        """
        product = ProductRepository.get_by_id(db, product_id)
        if not product:
            logger.warning("Product id=%s not found to toggle active status", product_id)
            return None

        product.is_active = not product.is_active
        db.commit()
        db.refresh(product)
        logger.info("Toggled active status for product id=%s to %s", product_id, product.is_active)
        return product

    @staticmethod
    def update_current_price(
        db: Session, product_id: int, price: float
    ) -> Optional[Product]:
        """Update the current price of a product.

        Args:
            db: Database session.
            product_id: Product ID to update.
            price: New current price.

        Returns:
            Updated Product instance or None if not found.
        """
        product = ProductRepository.get_by_id(db, product_id)
        if not product:
            logger.warning("Product id=%s not found to update current price", product_id)
            return None

        product.current_price = price
        db.commit()
        db.refresh(product)
        logger.info("Updated current price for product id=%s to %s", product_id, price)
        return product

    @staticmethod
    def count(db: Session, active_only: bool = False) -> int:
        """Count the total number of products.

        Args:
            db: Database session.
            active_only: If True, count only active products.

        Returns:
            Total count.
        """
        stmt = select(func.count(Product.id))
        if active_only:
            stmt = stmt.where(Product.is_active.is_(True))
        return db.scalar(stmt) or 0


class PriceRepository:
    """Repository handling historical price records."""

    @staticmethod
    def add_record(
        db: Session,
        product_id: int,
        price: float,
        currency: str = "€",
    ) -> PriceRecord:
        """Add a historical price entry for a product.

        Args:
            db: Database session.
            product_id: Associated Product ID.
            price: Scraped price value.
            currency: Currency code or symbol.

        Returns:
            The created PriceRecord instance.
        """
        record = PriceRecord(
            product_id=product_id,
            price=price,
            currency=currency,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        logger.info("Added price record for product id=%s: %s %s", product_id, price, currency)
        return record

    @staticmethod
    def get_history(
        db: Session, product_id: int, limit: int = 500
    ) -> List[PriceRecord]:
        """Get price history for a given product ordered by scraped_at ascending.

        Args:
            db: Database session.
            product_id: Associated Product ID.
            limit: Maximum number of records to return.

        Returns:
            List of PriceRecord instances.
        """
        stmt = (
            select(PriceRecord)
            .where(PriceRecord.product_id == product_id)
            .order_by(PriceRecord.scraped_at.asc())
            .limit(limit)
        )
        return list(db.scalars(stmt).all())

    @staticmethod
    def get_latest(db: Session, product_id: int) -> Optional[PriceRecord]:
        """Get the latest recorded price for a product.

        Args:
            db: Database session.
            product_id: Associated Product ID.

        Returns:
            Most recent PriceRecord or None.
        """
        stmt = (
            select(PriceRecord)
            .where(PriceRecord.product_id == product_id)
            .order_by(PriceRecord.scraped_at.desc())
            .limit(1)
        )
        return db.scalars(stmt).first()

    @staticmethod
    def get_by_date_range(
        db: Session,
        product_id: int,
        start_date: datetime,
        end_date: datetime,
    ) -> List[PriceRecord]:
        """Get price history within a specified date/time range.

        Args:
            db: Database session.
            product_id: Associated Product ID.
            start_date: Range start timestamp.
            end_date: Range end timestamp.

        Returns:
            List of PriceRecord instances within the range.
        """
        stmt = (
            select(PriceRecord)
            .where(
                PriceRecord.product_id == product_id,
                PriceRecord.scraped_at >= start_date,
                PriceRecord.scraped_at <= end_date,
            )
            .order_by(PriceRecord.scraped_at.asc())
        )
        return list(db.scalars(stmt).all())


class ScrapeLogRepository:
    """Repository handling scrape execution logs."""

    @staticmethod
    def add_log(
        db: Session,
        product_id: int,
        status: str,
        error_message: Optional[str] = None,
        response_time_ms: Optional[int] = None,
    ) -> ScrapeLog:
        """Create and persist a scrape log entry.

        Args:
            db: Database session.
            product_id: Associated Product ID.
            status: Scrape outcome ('success' or 'error').
            error_message: Detailed error message if failed.
            response_time_ms: Response time in milliseconds.

        Returns:
            The created ScrapeLog instance.
        """
        log_entry = ScrapeLog(
            product_id=product_id,
            status=status,
            error_message=error_message,
            response_time_ms=response_time_ms,
        )
        db.add(log_entry)
        db.commit()
        db.refresh(log_entry)
        logger.info(
            "Logged scrape event for product id=%s status=%s time_ms=%s",
            product_id,
            status,
            response_time_ms,
        )
        return log_entry

    @staticmethod
    def get_logs(
        db: Session, product_id: Optional[int] = None, limit: int = 100
    ) -> List[ScrapeLog]:
        """Retrieve recent scrape logs, optionally filtered by product_id.

        Args:
            db: Database session.
            product_id: Optional Product ID to filter by.
            limit: Maximum number of log entries to retrieve.

        Returns:
            List of ScrapeLog instances ordered by timestamp descending.
        """
        stmt = select(ScrapeLog)
        if product_id is not None:
            stmt = stmt.where(ScrapeLog.product_id == product_id)
        stmt = stmt.order_by(ScrapeLog.timestamp.desc()).limit(limit)
        return list(db.scalars(stmt).all())
