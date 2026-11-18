"""Tests for CSV and JSON data export service."""
import csv
import io
from datetime import datetime, timezone

from src.services.exporter import (
    export_all_products_csv,
    export_product_history_csv,
    export_product_history_json,
)


def test_export_product_history_csv():
    product = {
        "id": 1,
        "name": "Test Book",
        "url": "https://example.com/item",
        "currency": "€",
        "target_price": 50.0,
    }
    records = [
        {"price": 60.0, "scraped_at": datetime(2026, 1, 1, 12, 0, tzinfo=timezone.utc)},
        {"price": 45.0, "scraped_at": datetime(2026, 1, 2, 12, 0, tzinfo=timezone.utc)},
    ]

    csv_text = export_product_history_csv(product, records)
    reader = csv.reader(io.StringIO(csv_text))
    rows = list(reader)

    assert len(rows) == 3  # header + 2 rows
    assert rows[0][0] == "product_id"
    assert rows[0][4] == "price"
    assert rows[0][7] == "target_met"

    # Second row checks: price 60.0, target 50.0 -> NO
    assert rows[1][4] == "60.00"
    assert rows[1][7] == "NO"

    # Third row checks: price 45.0, target 50.0 -> YES, change -15.00
    assert rows[2][4] == "45.00"
    assert rows[2][7] == "YES"
    assert rows[2][8] == "-15.00"


def test_export_product_history_json():
    product = {
        "id": 2,
        "name": "Keyboard",
        "url": "https://example.com/kb",
        "currency": "€",
        "target_price": 80.0,
    }
    records = [
        {"price": 99.0, "scraped_at": "2026-01-01T10:00:00"},
        {"price": 79.0, "scraped_at": "2026-01-02T10:00:00"},
    ]

    data = export_product_history_json(product, records)
    assert data["product"]["id"] == 2
    assert data["product"]["name"] == "Keyboard"
    assert data["summary"]["record_count"] == 2
    assert data["summary"]["min_price"] == 79.0
    assert data["summary"]["max_price"] == 99.0
    assert len(data["history"]) == 2
    assert data["history"][1]["target_met"] is True


def test_export_all_products_csv():
    products = [
        type("Prod", (), {
            "id": 1,
            "name": "Item A",
            "url": "http://a.com",
            "css_selector": ".price",
            "current_price": 25.5,
            "target_price": 20.0,
            "currency": "€",
            "is_active": True,
            "created_at": "2026-01-01",
            "updated_at": "2026-01-02",
        })(),
        type("Prod", (), {
            "id": 2,
            "name": "Item B",
            "url": "http://b.com",
            "css_selector": "#cost",
            "current_price": None,
            "target_price": None,
            "currency": "$",
            "is_active": False,
            "created_at": "2026-01-01",
            "updated_at": "2026-01-02",
        })(),
    ]

    csv_text = export_all_products_csv(products)
    reader = csv.reader(io.StringIO(csv_text))
    rows = list(reader)

    assert len(rows) == 3
    assert rows[1][0] == "1"
    assert rows[1][1] == "Item A"
    assert rows[1][4] == "25.50"
    assert rows[1][7] == "active"
    assert rows[2][7] == "paused"
