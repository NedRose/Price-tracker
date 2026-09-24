"""Tests for price extraction logic."""
import pytest
from src.scraper.selectors import extract_price


def test_extract_price_euro_format():
    assert extract_price("€12.99") == 12.99


def test_extract_price_comma_decimal():
    assert extract_price("12,99 €") == 12.99


def test_extract_price_thousands():
    assert extract_price("1,234.56") == 1234.56


def test_extract_price_czech_format():
    assert extract_price("1 234,56 Kč") == 1234.56


def test_extract_price_plain_number():
    assert extract_price("42.00") == 42.0


def test_extract_price_no_price():
    assert extract_price("N/A") is None


def test_extract_price_empty():
    assert extract_price("") is None


def test_extract_price_with_text():
    assert extract_price("Price: $29.99 USD") == 29.99
