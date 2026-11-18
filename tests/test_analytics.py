"""Tests for pandas analytics and fake discount detection."""
from datetime import datetime, timezone

from src.analytics.analyzer import analyze_price_series


def test_analyze_empty_records():
    res = analyze_price_series([])
    assert res.count == 0
    assert res.current_price is None
    assert res.recommendation == "NEUTRAL"
    assert res.is_fake_discount is False


def test_analyze_single_record():
    records = [{"price": 100.0, "scraped_at": datetime.now(timezone.utc)}]
    res = analyze_price_series(records, target_price=120.0)
    assert res.count == 1
    assert res.current_price == 100.0
    assert res.min_price == 100.0
    assert res.max_price == 100.0
    assert res.mean_price == 100.0
    assert res.median_price == 100.0
    assert res.std_dev == 0.0
    assert res.recommendation == "BUY"  # price <= target_price


def test_analyze_price_series_statistics():
    records = [
        {"price": 10.0, "scraped_at": "2026-01-01T10:00:00"},
        {"price": 20.0, "scraped_at": "2026-01-02T10:00:00"},
        {"price": 30.0, "scraped_at": "2026-01-03T10:00:00"},
    ]
    res = analyze_price_series(records)
    assert res.count == 3
    assert res.min_price == 10.0
    assert res.max_price == 30.0
    assert res.mean_price == 20.0
    assert res.median_price == 20.0
    assert res.current_price == 30.0
    assert res.trend_direction == "Increasing"
    assert res.change_pct == 200.0
    assert res.change_absolute == 20.0


def test_analyze_fake_discount_detection():
    # Price was 100, then artificially spiked to 200, then dropped to 150 (still above median 100-150)
    records = [
        {"price": 100.0, "scraped_at": "2026-01-01T10:00:00"},
        {"price": 100.0, "scraped_at": "2026-01-02T10:00:00"},
        {"price": 200.0, "scraped_at": "2026-01-03T10:00:00"},  # spike before sale
        {"price": 150.0, "scraped_at": "2026-01-04T10:00:00"},  # "discounted" to 150
    ]
    res = analyze_price_series(records)
    assert res.is_fake_discount is True
    assert "Podozrivá zľava" in res.discount_verdict
    assert res.recommendation == "WAIT"


def test_analyze_real_bargain_recommendation():
    records = [
        {"price": 100.0, "scraped_at": "2026-01-01T10:00:00"},
        {"price": 90.0, "scraped_at": "2026-01-02T10:00:00"},
        {"price": 80.0, "scraped_at": "2026-01-03T10:00:00"},
        {"price": 50.0, "scraped_at": "2026-01-04T10:00:00"},
    ]
    res = analyze_price_series(records, target_price=60.0)
    assert res.is_fake_discount is False
    assert res.recommendation == "BUY"
    assert res.current_price == 50.0
