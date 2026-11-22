"""Product CRUD endpoints."""
import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from src.api.schemas import (
    MessageResponse,
    ProductCreate,
    ProductResponse,
    ProductUpdate,
)
from src.database.repository import ProductRepository
from src.database.session import get_db
from src.services.exporter import export_all_products_csv

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("", response_model=list[ProductResponse])
def list_products(
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=1000)] = 100,
    active_only: bool = False,
    db: Session = Depends(get_db),
) -> list[ProductResponse]:
    """List tracked products with pagination and optional active filter."""
    products = ProductRepository.get_all(
        db=db,
        skip=skip,
        limit=limit,
        active_only=active_only,
    )
    return products


@router.get("/export/csv")
def export_products_catalog_csv(
    db: Session = Depends(get_db),
) -> Response:
    """Export all tracked products catalog as a downloadable CSV."""
    products = ProductRepository.get_all(db=db, skip=0, limit=10000)
    csv_data = export_all_products_csv(products)

    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={
            "Content-Disposition": 'attachment; filename="price_tracker_catalog.csv"',
            "Content-Type": "text/csv; charset=utf-8",
        },
    )


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
) -> ProductResponse:
    """Create a new tracked product."""
    product = ProductRepository.create(
        db=db,
        name=payload.name,
        url=payload.url,
        css_selector=payload.css_selector,
        target_price=payload.target_price,
        currency=payload.currency,
    )
    return product


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
) -> ProductResponse:
    """Get a single product by ID."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    return product


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
) -> ProductResponse:
    """Update an existing product."""
    product = ProductRepository.get_by_id(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    update_data = payload.model_dump(exclude_unset=True)
    updated_product = ProductRepository.update(
        db=db,
        product_id=product_id,
        **update_data,
    )
    if not updated_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    return updated_product


@router.delete("/{product_id}", response_model=MessageResponse)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Delete a tracked product."""
    success = ProductRepository.delete(db=db, product_id=product_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    return MessageResponse(
        message=f"Product {product_id} successfully deleted",
        success=True,
    )


@router.post("/{product_id}/toggle", response_model=ProductResponse)
def toggle_product_active(
    product_id: int,
    db: Session = Depends(get_db),
) -> ProductResponse:
    """Toggle is_active status of a product."""
    product = ProductRepository.toggle_active(db=db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    return product
