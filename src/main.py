"""CLI entry point for Price Tracker."""
import argparse
import asyncio
import logging
import sys

import uvicorn

from src.config import settings
from src.database.repository import PriceRepository, ProductRepository, ScrapeLogRepository
from src.database.session import SessionLocal, init_db
from src.scraper.engine import scrape_price

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

logger = logging.getLogger("price_tracker_cli")


def run_server() -> None:
    """Run uvicorn server with host and port from configuration."""
    uvicorn.run(
        "src.api.app:app",
        host=settings.host,
        port=settings.port,
        reload=False,
    )


async def run_scrape_all() -> None:
    """Perform a one-time scrape of all active products."""
    init_db()
    db = SessionLocal()
    try:
        products = ProductRepository.get_all(db, active_only=True)
        if not products:
            print("No active products found to scrape.")
            return

        print(f"Scraping {len(products)} active product(s)...")
        print("-" * 65)

        for p in products:
            print(f"[{p.id}] Scraping '{p.name or 'Unnamed'}' ({p.url})...", end=" ", flush=True)
            result = await scrape_price(
                url=p.url,
                css_selector=p.css_selector,
                currency=p.currency or "€",
            )
            if result.success and result.price is not None:
                PriceRepository.add_record(
                    db=db,
                    product_id=p.id,
                    price=result.price,
                    currency=result.currency,
                )
                ProductRepository.update_current_price(
                    db=db,
                    product_id=p.id,
                    price=result.price,
                )
                ScrapeLogRepository.add_log(
                    db=db,
                    product_id=p.id,
                    status="success",
                    response_time_ms=result.response_time_ms,
                )
                print(f"SUCCESS: {result.price:.2f} {result.currency} ({result.response_time_ms}ms)")
            else:
                ScrapeLogRepository.add_log(
                    db=db,
                    product_id=p.id,
                    status="error",
                    error_message=result.error,
                    response_time_ms=result.response_time_ms,
                )
                print(f"FAILED: {result.error}")
        print("-" * 65)
        print("Scrape completed.")
    finally:
        db.close()


def run_add_product(
    url: str,
    selector: str,
    name: str | None = None,
    target: float | None = None,
    currency: str = "€",
) -> None:
    """Add a new product to be tracked."""
    init_db()
    db = SessionLocal()
    try:
        product_name = name or url
        product = ProductRepository.create(
            db=db,
            name=product_name,
            url=url,
            css_selector=selector,
            target_price=target,
            currency=currency,
        )
        print(f"Successfully added product ID {product.id}: '{product.name}'")
        print(f"  URL:      {product.url}")
        print(f"  Selector: {product.css_selector}")
        if product.target_price is not None:
            print(f"  Target:   {product.target_price:.2f} {product.currency}")
    finally:
        db.close()


def run_list_products() -> None:
    """List all tracked products formatted as a table."""
    init_db()
    db = SessionLocal()
    try:
        products = ProductRepository.get_all(db, skip=0, limit=1000)
        if not products:
            print("No tracked products found.")
            return

        headers = f"{'ID':<4} | {'Name':<28} | {'Current':<12} | {'Target':<12} | {'Active':<6}"
        separator = "-" * len(headers)
        print(separator)
        print(headers)
        print(separator)

        for p in products:
            current = (
                f"{p.current_price:.2f} {p.currency}"
                if p.current_price is not None
                else "N/A"
            )
            target = (
                f"{p.target_price:.2f} {p.currency}"
                if p.target_price is not None
                else "N/A"
            )
            active_str = "Yes" if p.is_active else "No"
            name_str = (p.name or "Unnamed")[:28]

            print(
                f"{p.id:<4} | {name_str:<28} | {current:<12} | {target:<12} | {active_str:<6}"
            )
        print(separator)
    finally:
        db.close()


async def run_test_scrape(url: str, selector: str) -> None:
    """Test scraping a given URL with a selector without saving."""
    print(f"Testing scraper on URL: {url}")
    print(f"Using CSS selector: {selector}")
    result = await scrape_price(url, selector)
    if result.success:
        print("Result: SUCCESS")
        print(f"  Extracted Price: {result.price:.2f} {result.currency}")
        print(f"  Response Time:   {result.response_time_ms} ms")
        if result.raw_text:
            print(f"  Raw Text:        '{result.raw_text}'")
    else:
        print("Result: FAILED")
        print(f"  Error:         {result.error}")
        print(f"  Response Time: {result.response_time_ms} ms")
        if result.raw_text:
            print(f"  Raw Text:      '{result.raw_text}'")


def main() -> None:
    """CLI entry point dispatcher."""
    parser = argparse.ArgumentParser(
        prog="price-tracker",
        description="Price Tracker CLI tool",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    # server
    subparsers.add_parser("server", help="Run the FastAPI application server")

    # scrape
    subparsers.add_parser("scrape", help="One-time scrape of all active products")

    # add
    add_parser = subparsers.add_parser("add", help="Add a product to track")
    add_parser.add_argument("url", type=str, help="Product URL to track")
    add_parser.add_argument("selector", type=str, help="CSS selector for price element")
    add_parser.add_argument("--name", type=str, default=None, help="Product name/label")
    add_parser.add_argument("--target", type=float, default=None, help="Target threshold price")
    add_parser.add_argument("--currency", type=str, default="€", help="Currency symbol (default: €)")

    # list
    subparsers.add_parser("list", help="List all tracked products in a table")

    # test
    test_parser = subparsers.add_parser("test", help="Test scrape without saving")
    test_parser.add_argument("url", type=str, help="Product URL")
    test_parser.add_argument("selector", type=str, help="CSS selector for price element")

    args = parser.parse_args()

    if args.command == "server":
        run_server()
    elif args.command == "scrape":
        asyncio.run(run_scrape_all())
    elif args.command == "add":
        run_add_product(
            url=args.url,
            selector=args.selector,
            name=args.name,
            target=args.target,
            currency=args.currency,
        )
    elif args.command == "list":
        run_list_products()
    elif args.command == "test":
        asyncio.run(run_test_scrape(url=args.url, selector=args.selector))
    else:
        parser.print_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
