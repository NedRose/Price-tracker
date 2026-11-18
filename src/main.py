"""CLI entry point for Price Tracker."""
import argparse
import asyncio
import logging
import sys

import uvicorn

from src.analytics.analyzer import analyze_price_series
from src.analytics.visualizer import generate_price_chart
from src.config import settings
from src.database.repository import PriceRepository, ProductRepository, ScrapeLogRepository
from src.database.session import SessionLocal, init_db
from src.scraper.engine import scrape_price
from src.services.exporter import (
    export_all_products_csv,
    export_product_history_csv,
    export_product_history_json,
)
from src.services.notifier import notification_service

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


async def run_test_scrape(url: str, selector: str, engine: str = "httpx") -> None:
    """Test scraping a given URL with a selector without saving."""
    print(f"Testing scraper on URL: {url}")
    print(f"Using CSS selector: {selector} (engine: {engine})")
    result = await scrape_price(url, selector, engine=engine)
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


def run_analyze_product(product_id: int) -> None:
    """Analyze historical prices of a product using pandas and output summary."""
    init_db()
    db = SessionLocal()
    try:
        product = ProductRepository.get_by_id(db, product_id)
        if not product:
            print(f"Error: Product with ID {product_id} not found.")
            return

        records = PriceRepository.get_history(db, product_id, limit=2000)
        res = analyze_price_series(records, target_price=product.target_price)

        print("=" * 60)
        print(f"PANDAS PRICE ANALYSIS: {product.name or 'Product #' + str(product.id)}")
        print("=" * 60)
        print(f"URL:              {product.url}")
        print(f"Current Price:    {res.current_price} {product.currency if res.current_price is not None else ''}")
        print(f"Target Price:     {product.target_price} {product.currency if product.target_price is not None else 'Not set'}")
        print(f"Total Records:    {res.count}")
        print("-" * 60)
        print("STATISTICS:")
        print(f"  Minimum:        {res.min_price} {product.currency}")
        print(f"  Maximum:        {res.max_price} {product.currency}")
        print(f"  Mean (Average): {res.mean_price} {product.currency}")
        print(f"  Median:         {res.median_price} {product.currency}")
        print(f"  Std Deviation:  {res.std_dev} (volatility)")
        print(f"  Trend:          {res.trend_direction} ({res.change_pct:+.2f}%)")
        print("-" * 60)
        print("MARKET AUDIT & FAKE DISCOUNT DETECTION:")
        print(f"  Fake Discount?  {'YES - SUSPICIOUS' if res.is_fake_discount else 'NO'}")
        print(f"  Verdict:        {res.discount_verdict}")
        print("-" * 60)
        print(f"RECOMMENDATION:   [{res.recommendation}]")
        print(f"  Reason:         {res.recommendation_reason}")
        print("=" * 60)
    finally:
        db.close()


def run_generate_chart(product_id: int, output_path: str | None = None) -> None:
    """Generate Matplotlib price history chart and save to file."""
    init_db()
    db = SessionLocal()
    try:
        product = ProductRepository.get_by_id(db, product_id)
        if not product:
            print(f"Error: Product with ID {product_id} not found.")
            return

        records = PriceRepository.get_history(db, product_id, limit=2000)
        target_file = output_path or f"product_{product_id}_chart.png"

        generate_price_chart(
            records=records,
            product_name=product.name or f"Product #{product.id}",
            currency=product.currency or "€",
            target_price=product.target_price,
            output_path=target_file,
        )
        print(f"Successfully generated price chart: {target_file}")
    finally:
        db.close()


def run_export_data(
    fmt: str = "csv",
    product_id: int | None = None,
    output_file: str | None = None,
) -> None:
    """Export product price records or catalog to CSV or JSON file."""
    import json

    init_db()
    db = SessionLocal()
    try:
        fmt = fmt.lower()
        if product_id is not None:
            product = ProductRepository.get_by_id(db, product_id)
            if not product:
                print(f"Error: Product with ID {product_id} not found.")
                return

            records = PriceRepository.get_history(db, product_id, limit=5000)
            if fmt == "csv":
                content = export_product_history_csv(product, records)
                def_filename = f"product_{product_id}_history.csv"
            else:
                data = export_product_history_json(product, records)
                content = json.dumps(data, ensure_ascii=False, indent=2)
                def_filename = f"product_{product_id}_history.json"
        else:
            products = ProductRepository.get_all(db, skip=0, limit=10000)
            if fmt == "csv":
                content = export_all_products_csv(products)
                def_filename = "price_tracker_catalog.csv"
            else:
                prod_dicts = [
                    {
                        "id": p.id,
                        "name": p.name,
                        "url": p.url,
                        "current_price": p.current_price,
                        "target_price": p.target_price,
                        "currency": p.currency,
                        "is_active": p.is_active,
                    }
                    for p in products
                ]
                content = json.dumps({"products": prod_dicts}, ensure_ascii=False, indent=2)
                def_filename = "price_tracker_catalog.json"

        target_path = output_file or def_filename
        with open(target_path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Successfully exported {fmt.upper()} data to: {target_path}")
    finally:
        db.close()


async def run_notify_test() -> None:
    """Send test notification via Telegram Bot API."""
    print("Testing Telegram connection...")
    try:
        res = await notification_service.telegram.test_connection()
        if res.get("ok"):
            bot = res.get("bot", {})
            print(f"SUCCESS: Connected to Telegram bot @{bot.get('username')}. Test message sent!")
        else:
            print(f"FAILED: {res.get('error')}")
    except Exception as e:
        print(f"ERROR: {e}")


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
    test_parser.add_argument("--engine", choices=["httpx", "playwright", "auto"], default="httpx", help="Scraping engine")

    # analyze
    analyze_parser = subparsers.add_parser("analyze", help="Analyze price history using pandas")
    analyze_parser.add_argument("product_id", type=int, help="ID of product to analyze")

    # chart
    chart_parser = subparsers.add_parser("chart", help="Generate Matplotlib price chart image")
    chart_parser.add_argument("product_id", type=int, help="ID of product to chart")
    chart_parser.add_argument("--output", type=str, default=None, help="Output PNG file path")

    # export
    export_parser = subparsers.add_parser("export", help="Export price history or products to CSV/JSON")
    export_parser.add_argument("--format", choices=["csv", "json"], default="csv", help="Export format (csv or json)")
    export_parser.add_argument("--product-id", type=int, default=None, help="Product ID (omit to export all products)")
    export_parser.add_argument("--output", type=str, default=None, help="Output destination file path")

    # notify-test
    subparsers.add_parser("notify-test", help="Send a test notification to Telegram")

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
        asyncio.run(run_test_scrape(url=args.url, selector=args.selector, engine=args.engine))
    elif args.command == "analyze":
        run_analyze_product(product_id=args.product_id)
    elif args.command == "chart":
        run_generate_chart(product_id=args.product_id, output_path=args.output)
    elif args.command == "export":
        run_export_data(fmt=args.format, product_id=args.product_id, output_file=args.output)
    elif args.command == "notify-test":
        asyncio.run(run_notify_test())
    else:
        parser.print_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
