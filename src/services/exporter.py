"""Data export service for generating CSV and JSON reports."""
from __future__ import annotations

import csv
import io
import json
from datetime import datetime, timezone
from typing import Any, Sequence


def export_product_history_csv(product: Any, records: Sequence[Any]) -> str:
    """Export historical price recordings for a specific product as a CSV string."""
    output = io.StringIO()
    writer = csv.writer(output, quoting=csv.QUOTE_MINIMAL, lineterminator="\n")

    # Header
    writer.writerow([
        "product_id",
        "product_name",
        "url",
        "timestamp_utc",
        "price",
        "currency",
        "target_price",
        "target_met",
        "change_from_prev",
    ])

    prod_id = getattr(product, "id", None) or (product.get("id") if isinstance(product, dict) else "")
    prod_name = getattr(product, "name", None) or (product.get("name") if isinstance(product, dict) else "")
    prod_url = getattr(product, "url", None) or (product.get("url") if isinstance(product, dict) else "")
    prod_target = getattr(product, "target_price", None) or (product.get("target_price") if isinstance(product, dict) else None)
    prod_currency = getattr(product, "currency", None) or (product.get("currency") if isinstance(product, dict) else "€")

    # Sort records chronologically ascending
    sorted_records = []
    for r in records:
        if isinstance(r, dict):
            p = r.get("price")
            ts = r.get("scraped_at")
        else:
            p = getattr(r, "price", None)
            ts = getattr(r, "scraped_at", None)
        if p is not None:
            sorted_records.append({"price": float(p), "scraped_at": str(ts)})

    sorted_records.sort(key=lambda x: str(x["scraped_at"]))

    prev_price: float | None = None
    for r in sorted_records:
        cur_price = r["price"]
        ts_str = r["scraped_at"]
        target_met = "YES" if (prod_target is not None and cur_price <= prod_target) else "NO"

        if prev_price is not None:
            diff = cur_price - prev_price
            change_str = f"{diff:+.2f}"
        else:
            change_str = "0.00"

        writer.writerow([
            prod_id,
            prod_name,
            prod_url,
            ts_str,
            f"{cur_price:.2f}",
            prod_currency,
            f"{prod_target:.2f}" if prod_target is not None else "",
            target_met,
            change_str,
        ])
        prev_price = cur_price

    return output.getvalue()


def export_product_history_json(product: Any, records: Sequence[Any]) -> dict[str, Any]:
    """Export product price history and summary metadata as a structured dictionary."""
    prod_id = getattr(product, "id", None) or (product.get("id") if isinstance(product, dict) else None)
    prod_name = getattr(product, "name", None) or (product.get("name") if isinstance(product, dict) else "Product")
    prod_url = getattr(product, "url", None) or (product.get("url") if isinstance(product, dict) else "")
    prod_target = getattr(product, "target_price", None) or (product.get("target_price") if isinstance(product, dict) else None)
    prod_currency = getattr(product, "currency", None) or (product.get("currency") if isinstance(product, dict) else "€")
    prod_active = getattr(product, "is_active", True)

    history_items: list[dict[str, Any]] = []
    prices: list[float] = []

    for r in records:
        if isinstance(r, dict):
            p = r.get("price")
            ts = r.get("scraped_at")
        else:
            p = getattr(r, "price", None)
            ts = getattr(r, "scraped_at", None)

        if p is not None:
            f_price = float(p)
            prices.append(f_price)
            history_items.append({
                "timestamp": str(ts),
                "price": f_price,
                "currency": prod_currency,
                "target_met": (prod_target is not None and f_price <= prod_target),
            })

    summary = {
        "record_count": len(prices),
        "min_price": min(prices) if prices else None,
        "max_price": max(prices) if prices else None,
        "latest_price": prices[-1] if prices else None,
    }

    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "product": {
            "id": prod_id,
            "name": prod_name,
            "url": prod_url,
            "currency": prod_currency,
            "target_price": prod_target,
            "is_active": prod_active,
        },
        "summary": summary,
        "history": history_items,
    }


def export_all_products_csv(products: Sequence[Any]) -> str:
    """Export the list of all tracked products as a summary CSV."""
    output = io.StringIO()
    writer = csv.writer(output, quoting=csv.QUOTE_MINIMAL, lineterminator="\n")

    writer.writerow([
        "id",
        "name",
        "url",
        "css_selector",
        "current_price",
        "target_price",
        "currency",
        "is_active",
        "created_at",
        "updated_at",
    ])

    for p in products:
        p_id = getattr(p, "id", "")
        p_name = getattr(p, "name", "")
        p_url = getattr(p, "url", "")
        p_sel = getattr(p, "css_selector", "")
        p_cur = getattr(p, "current_price", None)
        p_tar = getattr(p, "target_price", None)
        p_curr = getattr(p, "currency", "€")
        p_act = "active" if getattr(p, "is_active", True) else "paused"
        p_created = getattr(p, "created_at", "")
        p_updated = getattr(p, "updated_at", "")

        writer.writerow([
            p_id,
            p_name,
            p_url,
            p_sel,
            f"{p_cur:.2f}" if p_cur is not None else "",
            f"{p_tar:.2f}" if p_tar is not None else "",
            p_curr,
            p_act,
            str(p_created),
            str(p_updated),
        ])

    return output.getvalue()
