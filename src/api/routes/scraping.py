"""Scraping operations endpoints."""
import logging
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from src.api.schemas import ScrapeResultResponse, ScrapeTestRequest
from src.database.repository import (
    PriceRepository,
    ProductRepository,
    ScrapeLogRepository,
)
from src.database.session import get_db
from src.scraper.engine import scrape_price
from src.services.notifier import AlertPayload, notification_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/scrape", tags=["scraping"])


@router.post("/test", response_model=ScrapeResultResponse)
async def test_scrape_endpoint(
    payload: ScrapeTestRequest,
) -> ScrapeResultResponse:
    """Test scrape a URL without saving results."""
    result = await scrape_price(
        url=payload.url,
        css_selector=payload.css_selector,
        engine=payload.engine or "httpx",
    )
    return ScrapeResultResponse(
        success=result.success,
        price=result.price,
        currency=result.currency,
        error=result.error,
        response_time_ms=result.response_time_ms,
        raw_text=result.raw_text,
    )


@router.post("/{product_id}", response_model=ScrapeResultResponse)
async def scrape_single_product(
    product_id: int,
    db: Session = Depends(get_db),
) -> ScrapeResultResponse:
    """Scrape a single product and save the result."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    result = await scrape_price(
        url=product.url,
        css_selector=product.css_selector,
        currency=product.currency or "€",
    )

    if result.success and result.price is not None:
        old_price = product.current_price
        PriceRepository.add_record(
            db=db,
            product_id=product.id,
            price=result.price,
            currency=result.currency,
        )
        ProductRepository.update_current_price(
            db=db,
            product_id=product.id,
            price=result.price,
        )
        ScrapeLogRepository.add_log(
            db=db,
            product_id=product.id,
            status="success",
            response_time_ms=result.response_time_ms,
        )
        if notification_service.should_alert(
            product_id=product.id,
            new_price=result.price,
            target_price=product.target_price,
        ):
            alert = AlertPayload(
                product_id=product.id,
                name=product.name or product.url,
                url=product.url,
                new_price=result.price,
                old_price=old_price,
                target_price=product.target_price,
                currency=result.currency or product.currency or "€",
            )
            await notification_service.notify_target_reached(alert)
    else:
        ScrapeLogRepository.add_log(
            db=db,
            product_id=product.id,
            status="error",
            error_message=result.error,
            response_time_ms=result.response_time_ms,
        )

    return ScrapeResultResponse(
        success=result.success,
        price=result.price,
        currency=result.currency,
        error=result.error,
        response_time_ms=result.response_time_ms,
        raw_text=result.raw_text,
    )


@router.post("/all")
async def scrape_all_active_products(
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Scrape all active products and return a summary."""
    active_products = ProductRepository.get_all(db=db, active_only=True)
    total = len(active_products)
    success_count = 0
    failure_count = 0
    results: list[dict[str, Any]] = []

    for product in active_products:
        result = await scrape_price(
            url=product.url,
            css_selector=product.css_selector,
            currency=product.currency or "€",
        )

        if result.success and result.price is not None:
            old_price = product.current_price
            PriceRepository.add_record(
                db=db,
                product_id=product.id,
                price=result.price,
                currency=result.currency,
            )
            ProductRepository.update_current_price(
                db=db,
                product_id=product.id,
                price=result.price,
            )
            ScrapeLogRepository.add_log(
                db=db,
                product_id=product.id,
                status="success",
                response_time_ms=result.response_time_ms,
            )
            if notification_service.should_alert(
                product_id=product.id,
                new_price=result.price,
                target_price=product.target_price,
            ):
                alert = AlertPayload(
                    product_id=product.id,
                    name=product.name or product.url,
                    url=product.url,
                    new_price=result.price,
                    old_price=old_price,
                    target_price=product.target_price,
                    currency=result.currency or product.currency or "€",
                )
                await notification_service.notify_target_reached(alert)
            success_count += 1
            results.append(
                {
                    "product_id": product.id,
                    "name": product.name,
                    "success": True,
                    "price": result.price,
                }
            )
        else:
            ScrapeLogRepository.add_log(
                db=db,
                product_id=product.id,
                status="error",
                error_message=result.error,
                response_time_ms=result.response_time_ms,
            )
            failure_count += 1
            results.append(
                {
                    "product_id": product.id,
                    "name": product.name,
                    "success": False,
                    "error": result.error,
                }
            )

    return {
        "total": total,
        "successful": success_count,
        "failed": failure_count,
        "results": results,
    }
