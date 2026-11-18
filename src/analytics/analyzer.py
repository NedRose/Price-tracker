"""Price series statistical analysis and fake discount detection using pandas."""
from __future__ import annotations

from dataclasses import asdict, dataclass
from datetime import datetime
from typing import Any, Sequence

import numpy as np
import pandas as pd


@dataclass
class PriceAnalysisResult:
    """Comprehensive statistical metrics calculated over historical price series."""

    count: int
    current_price: float | None
    min_price: float | None
    max_price: float | None
    mean_price: float | None
    median_price: float | None
    std_dev: float | None
    change_pct: float
    change_absolute: float
    trend_direction: str  # "Decreasing", "Increasing", "Stable"
    is_fake_discount: bool
    discount_verdict: str
    recommendation: str  # "BUY", "WAIT", "NEUTRAL"
    recommendation_reason: str

    def to_dict(self) -> dict[str, Any]:
        """Convert dataclass to dictionary."""
        return asdict(self)


def analyze_price_series(
    records: Sequence[Any],
    target_price: float | None = None,
) -> PriceAnalysisResult:
    """Analyze a sequence of price records using pandas.

    Supports objects with .price and .scraped_at attributes or dicts with corresponding keys.
    """
    if not records:
        return PriceAnalysisResult(
            count=0,
            current_price=None,
            min_price=None,
            max_price=None,
            mean_price=None,
            median_price=None,
            std_dev=None,
            change_pct=0.0,
            change_absolute=0.0,
            trend_direction="Stable",
            is_fake_discount=False,
            discount_verdict="Nedostatok historických dát pre analýzu zľavy.",
            recommendation="NEUTRAL",
            recommendation_reason="Zatiaľ neboli zaznamenané žiadne overenia ceny.",
        )

    # Convert records to list of dicts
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

    if not data:
        return PriceAnalysisResult(
            count=0,
            current_price=None,
            min_price=None,
            max_price=None,
            mean_price=None,
            median_price=None,
            std_dev=None,
            change_pct=0.0,
            change_absolute=0.0,
            trend_direction="Stable",
            is_fake_discount=False,
            discount_verdict="Záznamy neobsahujú platné číselné ceny.",
            recommendation="NEUTRAL",
            recommendation_reason="Chýbajú platné číselné hodnoty.",
        )

    df = pd.DataFrame(data)

    # Sort chronologically
    if "scraped_at" in df.columns and df["scraped_at"].notna().any():
        df["scraped_at"] = pd.to_datetime(df["scraped_at"])
        df = df.sort_values(by="scraped_at").reset_index(drop=True)

    series: pd.Series = df["price"]
    count = int(series.count())
    current_price = float(series.iloc[-1])
    min_price = float(series.min())
    max_price = float(series.max())
    mean_price = round(float(series.mean()), 2)
    median_price = round(float(series.median()), 2)
    std_dev = round(float(series.std()), 2) if count > 1 else 0.0

    # Trend calculation (comparing start to end)
    first_price = float(series.iloc[0])
    change_absolute = round(current_price - first_price, 2)
    if first_price > 0:
        change_pct = round(((current_price - first_price) / first_price) * 100, 2)
    else:
        change_pct = 0.0

    if change_absolute < -0.01:
        trend_direction = "Decreasing"
    elif change_absolute > 0.01:
        trend_direction = "Increasing"
    else:
        trend_direction = "Stable"

    # Fake discount detection
    # A fake discount is detected when:
    # 1. Price spiked right before dropping (artificial inflation before sale).
    # 2. Or current price is above historical median despite having dropped from recent peak.
    is_fake_discount = False
    discount_verdict = "Cena je stabilná bez anomálií."

    if count >= 3:
        # Check if the highest price was recorded just 1 step before current price
        max_idx = int(series.idxmax())
        penultimate_idx = count - 2
        recent_drop = current_price < series.iloc[penultimate_idx]

        if max_idx == penultimate_idx and recent_drop and current_price >= median_price:
            is_fake_discount = True
            discount_verdict = (
                f"Podozrivá zľava! Cena bola pred zľavou umelo navýšená na {max_price:.2f}, "
                f"pričom aktuálna cena ({current_price:.2f}) je stále rovná alebo vyššia ako dlhodobý medián ({median_price:.2f})."
            )
        elif current_price <= min_price:
            discount_verdict = f"Skutočná historická minimálna cena ({min_price:.2f})."
        elif current_price < median_price:
            discount_verdict = f"Výhodná cena pod dlhodobým mediánom ({median_price:.2f})."
        elif current_price > mean_price:
            discount_verdict = f"Cena je nad dlhodobým priemerom ({mean_price:.2f})."
    else:
        discount_verdict = "Málo meraní na detekciu cenových manipulácií."

    # Smart Recommendation Engine
    # Evaluates target price, percentiles and trend
    recommendation = "NEUTRAL"
    recommendation_reason = "Cena zodpovedá bežnému priemeru."

    q25 = float(series.quantile(0.25))

    if target_price is not None and current_price <= target_price:
        recommendation = "BUY"
        recommendation_reason = (
            f"Cieľová cena splnená! Aktuálna cena {current_price:.2f} je na alebo pod vaším cieľom {target_price:.2f}."
        )
    elif current_price <= q25 and not is_fake_discount:
        recommendation = "BUY"
        recommendation_reason = (
            f"Výborný čas na nákup. Cena patrí medzi najnižších 25% záznamov (≤ {q25:.2f})."
        )
    elif is_fake_discount:
        recommendation = "WAIT"
        recommendation_reason = "Odporúčame počkať. Zľava vykazuje znaky predchádzajúceho umelého navýšenia."
    elif current_price > mean_price and trend_direction == "Decreasing":
        recommendation = "WAIT"
        recommendation_reason = "Cena klesá, ale stále je nad priemerom. Oplatí sa počkať na ďalší pokles."
    elif current_price >= max_price and count > 1:
        recommendation = "WAIT"
        recommendation_reason = f"Cena je na historickom maxime ({max_price:.2f}). Odporúčame počkať na zľavu."

    return PriceAnalysisResult(
        count=count,
        current_price=current_price,
        min_price=min_price,
        max_price=max_price,
        mean_price=mean_price,
        median_price=median_price,
        std_dev=std_dev,
        change_pct=change_pct,
        change_absolute=change_absolute,
        trend_direction=trend_direction,
        is_fake_discount=is_fake_discount,
        discount_verdict=discount_verdict,
        recommendation=recommendation,
        recommendation_reason=recommendation_reason,
    )
