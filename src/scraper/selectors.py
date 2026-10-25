"""Price extraction and selector utilities."""
import logging
import re
from urllib.parse import urlparse

logger = logging.getLogger(__name__)

# Common CSS selectors mapped by domain/hostname patterns
COMMON_SELECTORS: dict[str, str] = {
    "books.toscrape.com": "p.price_color",
    "alza.sk": ".price-box__price",
    "alza.cz": ".price-box__price",
    "mall.sk": ".pro-price-current",
    "mall.cz": ".pro-price-current",
    "heureka.sk": ".c-product-price__current",
    "heureka.cz": ".c-product-price__current",
    "nay.sk": ".price-main",
    "datart.sk": ".product-price",
    "datart.cz": ".product-price",
    "amazon.com": ".a-price .a-offscreen",
    "amazon.de": ".a-price .a-offscreen",
    "amazon.co.uk": ".a-price .a-offscreen",
    "ebay.com": ".x-price-primary .ux-textspans",
}


def extract_currency(text: str, default: str = "€") -> str:
    """Extract currency symbol from raw text."""
    if not text or not isinstance(text, str):
        return default
    if "€" in text or "EUR" in text:
        return "€"
    if "£" in text or "GBP" in text:
        return "£"
    if "$" in text or "USD" in text:
        return "$"
    if "Kč" in text or "CZK" in text:
        return "Kč"
    if "zł" in text or "PLN" in text:
        return "zł"
    if "CHF" in text:
        return "CHF"
    return default


def extract_price(text: str) -> float | None:
    """Extract numeric price from various string formats.

    Supports formats like:
    - €12.99, 12.99€, 12,99 €
    - $1,234.56, 1 234,56 Kč, 12.99
    - 1.234,56 €, 1 234.56, etc.

    Args:
        text: Raw text string containing price information.

    Returns:
        Extracted float price value or None if parsing fails.
    """
    if not text or not isinstance(text, str):
        return None

    # Normalize whitespace: replace non-breaking spaces (\xa0, etc.) with standard space
    cleaned = re.sub(r"[\s\xa0\u202f]+", " ", text).strip()

    # Match numeric patterns with optional thousand separators and decimal part
    # A price typically has digits, maybe spaces, commas, or periods as separators.
    # Pattern looks for digits followed by combinations of separators and digits.
    # Examples:
    # 1,234.56 or 1 234,56 or 1.234,56 or 12.99 or 12,99 or 1234
    match = re.search(r"(\d[\d\s.,]*\d|\d)", cleaned)
    if not match:
        return None

    num_str = match.group(1).strip()

    # If spaces are used as thousand separators (e.g., '1 234,56' or '1 234.56')
    # Remove spaces that are between digits
    num_str = re.sub(r"(?<=\d)\s+(?=\d)", "", num_str)

    # Check decimal separator style
    # Case 1: Has both '.' and ',' (e.g. '1,234.56' or '1.234,56')
    if "." in num_str and "," in num_str:
        if num_str.rfind(".") > num_str.rfind(","):
            # Dot is decimal separator, comma is thousands separator: 1,234.56
            num_str = num_str.replace(",", "")
        else:
            # Comma is decimal separator, dot is thousands separator: 1.234,56
            num_str = num_str.replace(".", "").replace(",", ".")
    elif "," in num_str:
        # Only comma is present: e.g. 12,99 or 1,234
        parts = num_str.split(",")
        if len(parts) == 2:
            # If the part after comma has exactly 2 digits, or standard decimal length
            num_str = num_str.replace(",", ".")
        elif len(parts) > 2:
            # Multiple commas, like 1,234,567
            num_str = "".join(parts)
        else:
            num_str = num_str.replace(",", ".")
    elif "." in num_str:
        # Only dot is present: e.g. 12.99 or 1.234.567 or 1.234 (thousands)
        parts = num_str.split(".")
        if len(parts) > 2:
            # Multiple dots, thousands separators: 1.234.567
            num_str = "".join(parts)
        elif len(parts) == 2:
            # Single dot: e.g. 12.99 or 1.234
            # Usually in price scraping, single dot with 2 decimal digits is decimal point.
            # If 3 digits after dot, e.g. 1.234, could be thousands or thousandths. In prices, 2 digits is standard.
            # Keep as decimal point.
            pass

    try:
        price_val = float(num_str)
        return round(price_val, 2)
    except ValueError:
        logger.debug("Failed to convert cleaned string '%s' to float", num_str)
        return None


def suggest_selector(url: str) -> str | None:
    """Suggest a CSS selector based on URL domain.

    Args:
        url: Product website URL.

    Returns:
        Suggested CSS selector if domain matches COMMON_SELECTORS, else None.
    """
    if not url:
        return None

    try:
        parsed = urlparse(url)
        hostname = (parsed.hostname or "").lower()
        if hostname.startswith("www."):
            hostname = hostname[4:]

        for domain, selector in COMMON_SELECTORS.items():
            if hostname == domain or hostname.endswith("." + domain):
                return selector
    except Exception as e:
        logger.debug("Error parsing URL '%s': %s", url, e)

    return None
