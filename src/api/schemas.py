"""Pydantic v2 schemas for the Price Tracker API."""
from datetime import datetime

from pydantic import BaseModel, Field


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    url: str = Field(..., min_length=10)  # Use str, not HttpUrl for flexibility
    css_selector: str = Field(..., min_length=1)
    target_price: float | None = Field(None, ge=0)
    currency: str = Field("€", max_length=10)


class ProductUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=200)
    url: str | None = Field(None, min_length=10)
    css_selector: str | None = None
    target_price: float | None = None
    currency: str | None = None
    is_active: bool | None = None


class ProductResponse(BaseModel):
    id: int
    name: str
    url: str
    css_selector: str
    current_price: float | None
    target_price: float | None
    currency: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None

    model_config = {"from_attributes": True}


class PriceRecordResponse(BaseModel):
    id: int
    product_id: int
    price: float
    currency: str
    scraped_at: datetime

    model_config = {"from_attributes": True}


class PriceHistoryResponse(BaseModel):
    product: ProductResponse
    prices: list[PriceRecordResponse]
    total: int


class ScrapeResultResponse(BaseModel):
    success: bool
    price: float | None = None
    currency: str = "€"
    error: str | None = None
    response_time_ms: int = 0
    raw_text: str | None = None


class AnalyticsResponse(BaseModel):
    product_id: int
    statistics: dict
    trend: dict


class AdvancedAnalyticsResponse(BaseModel):
    product_id: int
    count: int
    current_price: float | None
    min_price: float | None
    max_price: float | None
    mean_price: float | None
    median_price: float | None
    std_dev: float | None
    change_pct: float
    change_absolute: float
    trend_direction: str
    is_fake_discount: bool
    discount_verdict: str
    recommendation: str
    recommendation_reason: str


class ScrapeTestRequest(BaseModel):
    url: str = Field(..., min_length=10)
    css_selector: str = Field(..., min_length=1)
    engine: str = Field("httpx", description="Engine: 'httpx', 'playwright', or 'auto'")


class MessageResponse(BaseModel):
    message: str
    success: bool = True
