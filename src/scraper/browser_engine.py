"""Headless browser scraping engine for JavaScript-rendered web pages."""
import logging
import time
from typing import Optional

from src.scraper.engine import ScrapeResult
from src.scraper.selectors import extract_currency, extract_price

logger = logging.getLogger(__name__)


def is_playwright_available() -> bool:
    """Check if Playwright package is installed and importable."""
    try:
        import playwright  # noqa: F401

        return True
    except ImportError:
        return False


async def scrape_price_playwright(
    url: str,
    css_selector: str,
    currency: str = "€",
    timeout_ms: int = 15000,
    headless: bool = True,
) -> ScrapeResult:
    """Scrape price from a JavaScript-rendered page using Playwright headless browser.

    Args:
        url: Target web page URL.
        css_selector: CSS selector for the price element.
        currency: Expected default currency.
        timeout_ms: Maximum wait time in milliseconds for element to render.
        headless: Whether to run browser in headless mode.

    Returns:
        ScrapeResult dataclass instance with extracted price or error details.
    """
    start_time = time.monotonic()

    if not is_playwright_available():
        elapsed_ms = int((time.monotonic() - start_time) * 1000)
        return ScrapeResult(
            success=False,
            error=(
                "Playwright knižnica nie je nainštalovaná. Pre scraping dynamických JavaScript stránok "
                "nainštalujte: pip install playwright && playwright install chromium"
            ),
            response_time_ms=elapsed_ms,
        )

    try:
        from playwright.async_api import async_playwright

        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=headless,
                args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
            )
            context = await browser.new_context(
                user_agent=(
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
                ),
                viewport={"width": 1280, "height": 800},
            )
            page = await context.new_page()

            try:
                # Navigate to the page
                await page.goto(url, wait_until="domcontentloaded", timeout=timeout_ms)

                # Wait for the selector to appear in DOM after JS execution
                locator = page.locator(css_selector).first
                await locator.wait_for(state="attached", timeout=timeout_ms)
                raw_text = (await locator.inner_text()).strip()

                elapsed_ms = int((time.monotonic() - start_time) * 1000)

                price = extract_price(raw_text)
                if price is None:
                    return ScrapeResult(
                        success=False,
                        error=f"Nepodarilo sa extrahovať číselnú cenu z textu: '{raw_text}'",
                        response_time_ms=elapsed_ms,
                        raw_text=raw_text,
                    )

                detected_currency = extract_currency(raw_text, default=currency or "€")
                final_currency = detected_currency if (currency == "€" or not currency) else currency

                logger.info(
                    "Playwright úspešne vyťažil %s: %.2f %s (%d ms)",
                    url,
                    price,
                    final_currency,
                    elapsed_ms,
                )
                return ScrapeResult(
                    success=True,
                    price=price,
                    currency=final_currency,
                    response_time_ms=elapsed_ms,
                    raw_text=raw_text,
                )
            finally:
                await context.close()
                await browser.close()

    except Exception as e:
        elapsed_ms = int((time.monotonic() - start_time) * 1000)
        logger.warning("Chyba pri Playwright scrapingu %s: %s", url, e)
        return ScrapeResult(
            success=False,
            error=f"Chyba Playwright prehliadača: {e}",
            response_time_ms=elapsed_ms,
        )
