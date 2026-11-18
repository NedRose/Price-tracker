"""APScheduler-based periodic scraping."""
import asyncio
import logging
from typing import Optional

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from src.config import settings
from src.database.repository import PriceRepository, ProductRepository, ScrapeLogRepository
from src.database.session import SessionLocal
from src.scraper.engine import scrape_price
from src.services.notifier import AlertPayload, notification_service

logger = logging.getLogger(__name__)


class ScrapeScheduler:
    """Periodic price scraping scheduler using AsyncIOScheduler."""

    def __init__(self, interval_minutes: Optional[int] = None) -> None:
        """Initialize ScrapeScheduler.

        Args:
            interval_minutes: Scraping interval in minutes. Defaults to settings.scrape_interval_minutes.
        """
        self.interval_minutes = interval_minutes or settings.scrape_interval_minutes
        self.scheduler = AsyncIOScheduler()
        self._is_running = False

    def start(self) -> None:
        """Add periodic scrape job and start the scheduler."""
        if self._is_running:
            logger.warning("ScrapeScheduler is already running.")
            return

        logger.info(
            "Starting ScrapeScheduler with interval of %s minutes...",
            self.interval_minutes,
        )
        self.scheduler.add_job(
            self.scrape_all_products,
            "interval",
            minutes=self.interval_minutes,
            id="scrape_all_products_job",
            replace_existing=True,
        )
        self.scheduler.start()
        self._is_running = True
        logger.info("ScrapeScheduler started successfully.")

    def stop(self) -> None:
        """Shutdown the scheduler."""
        if not self._is_running:
            logger.warning("ScrapeScheduler is not running.")
            return

        logger.info("Stopping ScrapeScheduler...")
        self.scheduler.shutdown(wait=False)
        self._is_running = False
        logger.info("ScrapeScheduler stopped.")

    async def scrape_all_products(self) -> None:
        """Fetch all active products and scrape prices asynchronously."""
        logger.info("Starting scrape_all_products run...")
        db = SessionLocal()
        try:
            active_products = ProductRepository.get_all(db, active_only=True)
            if not active_products:
                logger.info("No active products to scrape.")
                return

            logger.info("Found %d active products to scrape.", len(active_products))

            for product in active_products:
                product_id = product.id
                url = product.url
                selector = product.css_selector
                currency = product.currency or "€"

                logger.debug("Scraping product id=%d url=%s...", product_id, url)
                result = await scrape_price(url, selector, currency=currency)

                if result.success and result.price is not None:
                    old_price = product.current_price
                    # Save PriceRecord
                    PriceRepository.add_record(
                        db=db,
                        product_id=product_id,
                        price=result.price,
                        currency=result.currency,
                    )
                    # Update Product.current_price
                    ProductRepository.update_current_price(
                        db=db,
                        product_id=product_id,
                        price=result.price,
                    )
                    # Check for price drop alert
                    if notification_service.should_alert(
                        product_id=product_id,
                        new_price=result.price,
                        target_price=product.target_price,
                    ):
                        alert = AlertPayload(
                            product_id=product_id,
                            name=product.name or url,
                            url=url,
                            new_price=result.price,
                            old_price=old_price,
                            target_price=product.target_price,
                            currency=result.currency or currency,
                        )
                        asyncio.create_task(
                            notification_service.notify_target_reached(alert)
                        )
                    # Save ScrapeLog
                    ScrapeLogRepository.add_log(
                        db=db,
                        product_id=product_id,
                        status="success",
                        response_time_ms=result.response_time_ms,
                    )
                    logger.info(
                        "Product id=%d scraped successfully: %.2f %s",
                        product_id,
                        result.price,
                        result.currency,
                    )
                else:
                    error_msg = result.error or "Unknown scraping error"
                    ScrapeLogRepository.add_log(
                        db=db,
                        product_id=product_id,
                        status="error",
                        error_message=error_msg,
                        response_time_ms=result.response_time_ms,
                    )
                    logger.warning(
                        "Failed scraping product id=%d (%s): %s",
                        product_id,
                        url,
                        error_msg,
                    )

            logger.info("Finished scrape_all_products run.")
        except Exception as e:
            logger.exception("Unexpected error in scrape_all_products: %s", e)
        finally:
            db.close()
