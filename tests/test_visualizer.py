"""Tests for Matplotlib chart generation."""
import os
from datetime import datetime, timezone

from src.analytics.visualizer import generate_price_chart


def test_generate_price_chart_empty():
    png_bytes = generate_price_chart([], product_name="Empty Item")
    assert isinstance(png_bytes, bytes)
    assert len(png_bytes) > 0
    # Check PNG magic bytes
    assert png_bytes.startswith(b"\x89PNG")


def test_generate_price_chart_with_data(tmp_path):
    records = [
        {"price": 120.0, "scraped_at": datetime(2026, 1, 1, 10, 0, tzinfo=timezone.utc)},
        {"price": 115.0, "scraped_at": datetime(2026, 1, 2, 10, 0, tzinfo=timezone.utc)},
        {"price": 99.0, "scraped_at": datetime(2026, 1, 3, 10, 0, tzinfo=timezone.utc)},
        {"price": 95.0, "scraped_at": datetime(2026, 1, 4, 10, 0, tzinfo=timezone.utc)},
    ]
    out_file = str(tmp_path / "chart.png")
    png_bytes = generate_price_chart(
        records=records,
        product_name="Test Product",
        currency="€",
        target_price=100.0,
        output_path=out_file,
    )

    assert isinstance(png_bytes, bytes)
    assert png_bytes.startswith(b"\x89PNG")
    assert os.path.exists(out_file)
    assert os.path.getsize(out_file) > 1000
