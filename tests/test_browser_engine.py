"""Unit tests for browser engine and dynamic scraping support."""
from unittest.mock import AsyncMock, MagicMock, patch
import pytest

from src.scraper.browser_engine import is_playwright_available, scrape_price_playwright
from src.scraper.engine import ScrapeResult, scrape_price


def test_is_playwright_available_boolean():
    """Verify is_playwright_available returns a boolean."""
    res = is_playwright_available()
    assert isinstance(res, bool)


@pytest.mark.asyncio
async def test_scrape_price_playwright_not_installed():
    """Verify clear error message is returned when Playwright is not available."""
    with patch("src.scraper.browser_engine.is_playwright_available", return_value=False):
        result = await scrape_price_playwright(
            url="https://example.com/item",
            css_selector=".price",
        )
        assert result.success is False
        assert "Playwright" in (result.error or "")


@pytest.mark.asyncio
async def test_scrape_price_playwright_mocked_success():
    """Verify Playwright workflow when browser launches and extracts selector text."""
    mock_locator = AsyncMock()
    mock_locator.wait_for = AsyncMock()
    mock_locator.inner_text = AsyncMock(return_value=" 129,99 € ")

    mock_page = AsyncMock()
    mock_page.goto = AsyncMock()
    mock_page.locator = MagicMock(return_value=MagicMock(first=mock_locator))

    mock_context = AsyncMock()
    mock_context.new_page = AsyncMock(return_value=mock_page)
    mock_context.close = AsyncMock()

    mock_browser = AsyncMock()
    mock_browser.new_context = AsyncMock(return_value=mock_context)
    mock_browser.close = AsyncMock()

    mock_playwright_instance = MagicMock()
    mock_playwright_instance.chromium.launch = AsyncMock(return_value=mock_browser)

    mock_async_playwright = MagicMock()
    mock_async_playwright.return_value.__aenter__ = AsyncMock(return_value=mock_playwright_instance)
    mock_async_playwright.return_value.__aexit__ = AsyncMock()

    with patch("src.scraper.browser_engine.is_playwright_available", return_value=True), \
         patch.dict("sys.modules", {"playwright.async_api": MagicMock(async_playwright=mock_async_playwright)}):
        result = await scrape_price_playwright(
            url="https://example.com/product",
            css_selector=".js-price",
            currency="€",
        )
        assert result.success is True
        assert result.price == 129.99
        assert result.currency == "€"


@pytest.mark.asyncio
async def test_scrape_price_delegates_to_playwright_engine():
    """Verify engine='playwright' calls scrape_price_playwright."""
    expected = ScrapeResult(success=True, price=49.99, currency="€", raw_text="49.99 €")
    with patch("src.scraper.browser_engine.scrape_price_playwright", new_callable=AsyncMock) as mock_pw:
        mock_pw.return_value = expected
        result = await scrape_price("https://example.com", ".price", engine="playwright")
        assert result == expected
        mock_pw.assert_called_once_with("https://example.com", ".price", currency="€")
