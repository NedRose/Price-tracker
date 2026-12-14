"""Matplotlib visualization engine for generating price history charts."""
from __future__ import annotations

import io
import os
from datetime import datetime
from typing import Any, Sequence

if os.getenv("VERCEL") or os.getenv("VERCEL_ENV"):
    os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")

import matplotlib

# Set non-interactive Agg backend to ensure thread-safety and headless operation
matplotlib.use("Agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd


def generate_price_chart(
    records: Sequence[Any],
    product_name: str = "Product",
    currency: str = "€",
    target_price: float | None = None,
    output_path: str | None = None,
) -> bytes:
    """Generate a high-resolution dark-themed PNG chart of price history using Matplotlib.

    Returns the PNG image as raw bytes. If output_path is provided, also writes to disk.
    """
    # Prepare data
    data: list[dict[str, Any]] = []
    for r in records:
        if isinstance(r, dict):
            price = r.get("price")
            scraped_at = r.get("scraped_at")
        else:
            price = getattr(r, "price", None)
            scraped_at = getattr(r, "scraped_at", None)

        if price is not None and not np.isnan(price):
            data.append({"price": float(price), "scraped_at": scraped_at})

    # Dark UI styling palette
    BG_COLOR = "#0d1117"
    PANEL_COLOR = "#161b22"
    GRID_COLOR = "#21262d"
    TEXT_COLOR = "#c9d1d9"
    ACCENT_BLUE = "#58a6ff"
    TARGET_COLOR = "#f0883e"
    MIN_COLOR = "#3fb950"
    MAX_COLOR = "#f85149"

    fig, ax = plt.subplots(figsize=(10, 5), facecolor=BG_COLOR, dpi=120)
    ax.set_facecolor(PANEL_COLOR)

    if not data:
        ax.text(
            0.5,
            0.5,
            "Žiadne historické dáta pre tento tovar\n(No historical data available)",
            ha="center",
            va="center",
            color=TEXT_COLOR,
            fontsize=13,
            transform=ax.transAxes,
        )
        ax.set_title(f"Price History: {product_name}", color="#ffffff", fontsize=14, pad=15)
        ax.axis("off")
    else:
        df = pd.DataFrame(data)
        if "scraped_at" in df.columns and df["scraped_at"].notna().any():
            df["scraped_at"] = pd.to_datetime(df["scraped_at"])
            df = df.sort_values(by="scraped_at").reset_index(drop=True)
            dates = df["scraped_at"]
        else:
            dates = pd.date_range(end=datetime.now(), periods=len(df), freq="h")

        prices = df["price"].values

        # Plot line and fill
        ax.plot(
            dates,
            prices,
            color=ACCENT_BLUE,
            linewidth=2.4,
            marker="o",
            markersize=5,
            markerfacecolor="#ffffff",
            markeredgecolor=ACCENT_BLUE,
            markeredgewidth=1.5,
            label=f"Cena ({currency})",
            zorder=3,
        )
        ax.fill_between(
            dates,
            prices,
            np.min(prices) * 0.98,
            color=ACCENT_BLUE,
            alpha=0.15,
            zorder=2,
        )

        # Target price horizontal reference line
        if target_price is not None and target_price > 0:
            ax.axhline(
                y=target_price,
                color=TARGET_COLOR,
                linestyle="--",
                linewidth=1.8,
                label=f"Cieľ: {target_price:.2f} {currency}",
                zorder=4,
            )

        # Min and Max markers
        min_idx = int(np.argmin(prices))
        max_idx = int(np.argmax(prices))

        ax.scatter(
            [dates.iloc[min_idx]],
            [prices[min_idx]],
            color=MIN_COLOR,
            s=80,
            zorder=5,
            label=f"Minimum: {prices[min_idx]:.2f} {currency}",
        )
        if min_idx != max_idx:
            ax.scatter(
                [dates.iloc[max_idx]],
                [prices[max_idx]],
                color=MAX_COLOR,
                s=80,
                zorder=5,
                label=f"Maximum: {prices[max_idx]:.2f} {currency}",
            )

        # Formatting axes
        ax.grid(True, linestyle=":", color=GRID_COLOR, alpha=0.8, zorder=1)
        ax.tick_params(colors=TEXT_COLOR, which="both", labelsize=9)

        # X-axis date formatting
        if len(dates) > 1 and (dates.iloc[-1] - dates.iloc[0]).total_seconds() > 86400:
            ax.xaxis.set_major_formatter(mdates.DateFormatter("%d.%m %H:%M"))
        else:
            ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
        fig.autofmt_xdate(rotation=30)

        # Spines styling
        for spine in ax.spines.values():
            spine.set_color(GRID_COLOR)

        ax.set_title(
            f"{product_name} — Vývoj ceny ({currency})",
            color="#ffffff",
            fontsize=13,
            fontweight="bold",
            pad=15,
        )
        ax.set_ylabel(f"Cena v {currency}", color=TEXT_COLOR, fontsize=10, labelpad=10)

        legend = ax.legend(
            loc="upper left",
            facecolor=PANEL_COLOR,
            edgecolor=GRID_COLOR,
            fontsize=9,
            labelcolor=TEXT_COLOR,
        )
        legend.get_frame().set_alpha(0.9)

    plt.tight_layout()

    # Save to BytesIO buffer
    buf = io.BytesIO()
    plt.savefig(buf, format="png", facecolor=fig.get_facecolor(), bbox_inches="tight")
    plt.close(fig)

    image_bytes = buf.getvalue()

    if output_path:
        with open(output_path, "wb") as f:
            f.write(image_bytes)

    return image_bytes
