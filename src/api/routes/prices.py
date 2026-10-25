"""Price history endpoint — analytics planned for final version."""
import logging
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from src.api.schemas import (
    AnalyticsResponse,
    PriceHistoryResponse,
    PriceRecordResponse,
    ProductResponse,
)
from src.database.repository import PriceRepository, ProductRepository
from src.database.session import get_db

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/products", tags=["prices"])


@router.get("/{product_id}/prices", response_model=PriceHistoryResponse)
def get_price_history(
    product_id: int,
    limit: Annotated[int, Query(ge=1, le=5000)] = 500,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    db: Session = Depends(get_db),
) -> PriceHistoryResponse:
    """Return price recording history for a product."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    if start_date and end_date:
        records = PriceRepository.get_by_date_range(
            db=db,
            product_id=product_id,
            start_date=start_date,
            end_date=end_date,
        )
    else:
        records = PriceRepository.get_history(db=db, product_id=product_id, limit=limit)

    price_responses = [PriceRecordResponse.model_validate(r) for r in records]
    return PriceHistoryResponse(
        product=ProductResponse.model_validate(product),
        prices=price_responses,
        total=len(price_responses),
    )


@router.get("/{product_id}/analytics", response_model=AnalyticsResponse)
def get_product_analytics(
    product_id: int,
    db: Session = Depends(get_db),
) -> AnalyticsResponse:
    """Return aggregated statistical price metrics and trend direction."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    records = PriceRepository.get_history(db=db, product_id=product_id, limit=500)
    prices = [r.price for r in records if r.price is not None]

    if not prices:
        return AnalyticsResponse(
            product_id=product_id,
            statistics={"min": None, "max": None, "mean": None, "count": 0},
            trend={"direction": "Stable", "change_pct": 0.0},
        )

    min_val = min(prices)
    max_val = max(prices)
    mean_val = round(sum(prices) / len(prices), 2)

    direction = "Stable"
    change_pct = 0.0
    if len(prices) >= 2:
        diff = prices[-1] - prices[0]
        if prices[0] > 0:
            change_pct = round((diff / prices[0]) * 100, 2)
        if diff < 0:
            direction = "Decreasing"
        elif diff > 0:
            direction = "Increasing"

    return AnalyticsResponse(
        product_id=product_id,
        statistics={
            "min": min_val,
            "max": max_val,
            "mean": mean_val,
            "count": len(prices),
        },
        trend={"direction": direction, "change_pct": change_pct},
    )
