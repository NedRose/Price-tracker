"""Integration tests for FastAPI REST API endpoints."""
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient

from src.api.app import app
from src.database.session import get_db
from src.scraper.engine import ScrapeResult


@pytest.fixture
def client(db_session):
    """FastAPI TestClient backed by isolated in-memory SQLite session."""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_product_crud_and_exports(client):
    """Verify creating, listing, toggling, exporting, charting, and deleting a product."""
    create_resp = client.post(
        "/api/products",
        json={
            "name": "API Test Book",
            "url": "https://example.com/book",
            "css_selector": ".price",
            "target_price": 50.0,
            "currency": "€",
        },
    )
    assert create_resp.status_code == 201
    product = create_resp.json()
    product_id = product["id"]
    assert product["name"] == "API Test Book"

    # List products
    list_resp = client.get("/api/products")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    # Catalog CSV export
    cat_csv = client.get("/api/products/export/csv")
    assert cat_csv.status_code == 200
    assert "text/csv" in cat_csv.headers["content-type"]
    assert "API Test Book" in cat_csv.text

    # Product CSV and JSON exports
    prod_csv = client.get(f"/api/products/{product_id}/export/csv")
    assert prod_csv.status_code == 200
    assert "text/csv" in prod_csv.headers["content-type"]

    prod_json = client.get(f"/api/products/{product_id}/export/json")
    assert prod_json.status_code == 200
    assert prod_json.json()["product"]["id"] == product_id

    # Chart PNG
    chart_resp = client.get(f"/api/products/{product_id}/chart.png")
    assert chart_resp.status_code == 200
    assert chart_resp.headers["content-type"] == "image/png"
    assert chart_resp.content.startswith(b"\x89PNG")

    # Advanced analytics endpoint
    adv_resp = client.get(f"/api/products/{product_id}/advanced-analytics")
    assert adv_resp.status_code == 200
    adv_data = adv_resp.json()
    assert adv_data["product_id"] == product_id
    assert adv_data["recommendation"] in ("BUY", "WAIT", "NEUTRAL")

    # Toggle active status
    toggle_resp = client.post(f"/api/products/{product_id}/toggle")
    assert toggle_resp.status_code == 200
    assert toggle_resp.json()["is_active"] is False

    # Delete product
    del_resp = client.delete(f"/api/products/{product_id}")
    assert del_resp.status_code == 200
    assert del_resp.json()["success"] is True


def test_scrape_all_route_matches_before_product_id(client):
    """Ensure POST /api/scrape/all does not collide with /{product_id}."""
    client.post(
        "/api/products",
        json={
            "name": "Scrape All Item",
            "url": "https://example.com/item",
            "css_selector": ".price",
            "target_price": 40.0,
            "currency": "€",
        },
    )

    mock_result = ScrapeResult(success=True, price=49.99, currency="€", response_time_ms=120)
    with patch("src.api.routes.scraping.scrape_price", new_callable=AsyncMock) as mock_scrape:
        mock_scrape.return_value = mock_result
        resp = client.post("/api/scrape/all")

    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 1
    assert data["successful"] == 1
    assert data["failed"] == 0
