"""Price history endpoint — analytics planned for final version."""
import json
import logging
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from src.analytics.analyzer import analyze_price_series
from src.analytics.visualizer import generate_price_chart
from src.services.exporter import export_product_history_csv, export_product_history_json
from src.api.schemas import (
    AdvancedAnalyticsResponse,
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
    """Return aggregated statistical price metrics and trend direction using pandas."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    records = PriceRepository.get_history(db=db, product_id=product_id, limit=1000)
    analysis = analyze_price_series(records, target_price=product.target_price)

    return AnalyticsResponse(
        product_id=product_id,
        statistics={
            "min": analysis.min_price,
            "max": analysis.max_price,
            "mean": analysis.mean_price,
            "median": analysis.median_price,
            "std": analysis.std_dev,
            "count": analysis.count,
        },
        trend={
            "direction": analysis.trend_direction,
            "change_pct": analysis.change_pct,
            "change_absolute": analysis.change_absolute,
        },
    )


@router.get("/{product_id}/advanced-analytics", response_model=AdvancedAnalyticsResponse)
def get_product_advanced_analytics(
    product_id: int,
    db: Session = Depends(get_db),
) -> AdvancedAnalyticsResponse:
    """Return detailed pandas time-series analytics and fake discount analysis."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    records = PriceRepository.get_history(db=db, product_id=product_id, limit=2000)
    analysis = analyze_price_series(records, target_price=product.target_price)

    return AdvancedAnalyticsResponse(
        product_id=product_id,
        count=analysis.count,
        current_price=analysis.current_price,
        min_price=analysis.min_price,
        max_price=analysis.max_price,
        mean_price=analysis.mean_price,
        median_price=analysis.median_price,
        std_dev=analysis.std_dev,
        change_pct=analysis.change_pct,
        change_absolute=analysis.change_absolute,
        trend_direction=analysis.trend_direction,
        is_fake_discount=analysis.is_fake_discount,
        discount_verdict=analysis.discount_verdict,
        recommendation=analysis.recommendation,
        recommendation_reason=analysis.recommendation_reason,
    )


@router.get("/{product_id}/chart.png")
def get_product_chart(
    product_id: int,
    db: Session = Depends(get_db),
) -> Response:
    """Generate and stream a high-resolution PNG chart of product price history."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    records = PriceRepository.get_history(db=db, product_id=product_id, limit=2000)
    image_bytes = generate_price_chart(
        records=records,
        product_name=product.name or f"Product #{product.id}",
        currency=product.currency or "€",
        target_price=product.target_price,
    )

    return Response(
        content=image_bytes,
        media_type="image/png",
        headers={"Content-Disposition": f'inline; filename="product_{product_id}_chart.png"'},
    )


@router.get("/{product_id}/export/csv")
def export_price_history_csv(
    product_id: int,
    db: Session = Depends(get_db),
) -> Response:
    """Export historical prices for a product as a downloadable CSV file."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    records = PriceRepository.get_history(db=db, product_id=product_id, limit=5000)
    csv_data = export_product_history_csv(product=product, records=records)

    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="product_{product_id}_history.csv"',
            "Content-Type": "text/csv; charset=utf-8",
        },
    )


@router.get("/{product_id}/export/json")
def export_price_history_json(
    product_id: int,
    db: Session = Depends(get_db),
) -> Response:
    """Export historical prices and product summary as a downloadable JSON file."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    records = PriceRepository.get_history(db=db, product_id=product_id, limit=5000)
    json_data = export_product_history_json(product=product, records=records)
    json_str = json.dumps(json_data, ensure_ascii=False, indent=2)

    return Response(
        content=json_str,
        media_type="application/json",
        headers={
            "Content-Disposition": f'attachment; filename="product_{product_id}_history.json"',
            "Content-Type": "application/json; charset=utf-8",
        },
    )
