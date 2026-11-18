"""Price scraping engine using HTTPX and BeautifulSoup4."""
import logging
import time
from dataclasses import dataclass

import httpx
from bs4 import BeautifulSoup

from src.config import settings
from src.scraper.selectors import extract_currency, extract_price

logger = logging.getLogger(__name__)

BROWSER_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,sk;q=0.8,cs;q=0.7",
    "Sec-Ch-Ua": '"Chromium";v="124", "Google Chrome";v="124"',
    "Sec-Ch-Ua-Mobile": "?0",
    "Sec-Ch-Ua-Platform": '"Windows"',
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Upgrade-Insecure-Requests": "1",
}


@dataclass
class ScrapeResult:
    """Result of a scraping attempt."""

    success: bool
    price: float | None = None
    currency: str = "€"
    error: str | None = None
    response_time_ms: int = 0
    raw_text: str | None = None


async def scrape_price(
    url: str,
    css_selector: str,
    currency: str = "€",
    engine: str = "httpx",
) -> ScrapeResult:
    """Scrape price from a URL using CSS selector.

    Args:
        url: Target web page URL.
        css_selector: CSS selector for the price element.
        currency: Expected default currency.
        engine: Scraping engine to use ('httpx', 'playwright', or 'auto').

    Returns:
        ScrapeResult dataclass instance.
    """
    if engine.lower() == "playwright":
        from src.scraper.browser_engine import scrape_price_playwright

        return await scrape_price_playwright(url, css_selector, currency=currency)

    start_time = time.monotonic()
    try:
        headers = dict(BROWSER_HEADERS)
        if settings.user_agent and settings.user_agent != "PriceTracker/1.0 (Educational Project)":
            headers["User-Agent"] = settings.user_agent

        async with httpx.AsyncClient(
            timeout=httpx.Timeout(settings.request_timeout_seconds),
            follow_redirects=True,
            headers=headers,
        ) as client:
            response = await client.get(url)
            response.raise_for_status()

        elapsed_ms = int((time.monotonic() - start_time) * 1000)

        soup = BeautifulSoup(response.text, "html.parser")
        element = soup.select_one(css_selector)

        if element is None:
            if engine.lower() == "auto":
                from src.scraper.browser_engine import (
                    is_playwright_available,
                    scrape_price_playwright,
                )

                if is_playwright_available():
                    logger.info("Selector '%s' not found via HTTPX; attempting Playwright fallback...", css_selector)
                    return await scrape_price_playwright(url, css_selector, currency=currency)

            return ScrapeResult(
                success=False,
                error=f"CSS selector '{css_selector}' not found on page",
                response_time_ms=elapsed_ms,
            )

        raw_text = element.get_text(strip=True)
        price = extract_price(raw_text)

        if price is None:
            return ScrapeResult(
                success=False,
                error=f"Could not parse price from text: '{raw_text}'",
                response_time_ms=elapsed_ms,
                raw_text=raw_text,
            )

        detected_currency = extract_currency(raw_text, default=currency or "€")
        final_currency = detected_currency if (currency == "€" or not currency) else currency

        logger.info("Scraped %s: %.2f %s", url, price, final_currency)
        return ScrapeResult(
            success=True,
            price=price,
            currency=final_currency,
            response_time_ms=elapsed_ms,
            raw_text=raw_text,
        )
    except httpx.TimeoutException:
        elapsed_ms = int((time.monotonic() - start_time) * 1000)
        return ScrapeResult(success=False, error="Request timed out", response_time_ms=elapsed_ms)
    except httpx.HTTPStatusError as e:
        elapsed_ms = int((time.monotonic() - start_time) * 1000)
        return ScrapeResult(
            success=False, error=f"HTTP {e.response.status_code}", response_time_ms=elapsed_ms
        )
    except Exception as e:
        elapsed_ms = int((time.monotonic() - start_time) * 1000)
        logger.exception("Unexpected error scraping %s", url)
        return ScrapeResult(success=False, error=str(e), response_time_ms=elapsed_ms)


async def test_scrape(url: str, css_selector: str) -> ScrapeResult:
    """Test scraping without saving. Same as scrape_price but explicitly for testing."""
    return await scrape_price(url, css_selector)
