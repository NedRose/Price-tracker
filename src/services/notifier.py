"""Notification service for price alerts via Telegram Bot API and Email."""
import asyncio
import email.message
import html
import logging
import smtplib
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Optional

import httpx

from src.config import settings

logger = logging.getLogger(__name__)


@dataclass
class AlertPayload:
    """Payload representing a price drop alert."""

    product_id: int
    name: str
    url: str
    new_price: float
    old_price: Optional[float]
    target_price: float
    currency: str = "€"


class TelegramNotifier:
    """Asynchronous Telegram Bot API notifier."""

    def __init__(
        self,
        token: Optional[str] = None,
        chat_id: Optional[str] = None,
        enabled: Optional[bool] = None,
    ) -> None:
        """Initialize Telegram notifier.

        Args:
            token: Bot API token. Defaults to settings.telegram_bot_token.
            chat_id: Target chat or user ID. Defaults to settings.telegram_chat_id.
            enabled: Whether telegram alerts are enabled. Defaults to settings.telegram_enabled.
        """
        self.token = token or settings.telegram_bot_token
        self.chat_id = chat_id or settings.telegram_chat_id
        self.enabled = (
            enabled if enabled is not None else settings.telegram_enabled
        ) and bool(self.token and self.chat_id)

    @property
    def api_base(self) -> str:
        """Base URL for Telegram bot API."""
        return f"https://api.telegram.org/bot{self.token}"

    async def send_message(
        self,
        text: str,
        parse_mode: str = "HTML",
        disable_web_page_preview: bool = False,
    ) -> dict[str, Any]:
        """Send message via Telegram Bot API.

        Args:
            text: Message text.
            parse_mode: HTML or Markdown.
            disable_web_page_preview: If True, suppresses link previews.

        Returns:
            JSON response from Telegram API.

        Raises:
            RuntimeError: If Telegram is not enabled or credentials are missing.
            httpx.HTTPError: If API call fails.
        """
        if not self.enabled:
            logger.info("Telegram notification skipped: service is disabled or credentials missing.")
            return {"ok": False, "description": "Telegram notifier is disabled"}

        url = f"{self.api_base}/sendMessage"
        payload = {
            "chat_id": str(self.chat_id),
            "text": text,
            "parse_mode": parse_mode,
            "disable_web_page_preview": disable_web_page_preview,
        }

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=payload)
            data = resp.json()
            if not resp.is_success or not data.get("ok"):
                logger.error("Telegram API error: %s", data)
                raise RuntimeError(
                    f"Telegram API returned error: {data.get('description', resp.status_code)}"
                )
            logger.info("Telegram notification sent successfully to chat_id=%s", self.chat_id)
            return data

    async def test_connection(self) -> dict[str, Any]:
        """Test bot credentials and send a test message."""
        if not self.token or not self.chat_id:
            return {"ok": False, "error": "Token or chat_id is missing"}

        async with httpx.AsyncClient(timeout=10.0) as client:
            me_resp = await client.get(f"{self.api_base}/getMe")
            if not me_resp.is_success:
                return {"ok": False, "error": f"Invalid bot token ({me_resp.status_code})"}
            bot_info = me_resp.json().get("result", {})

        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
        test_text = (
            "🔔 <b>Price Tracker — Test notifikácie</b>\n\n"
            "Prepojenie s Telegram Bot API funguje správne!\n"
            f"🤖 <b>Bot:</b> @{bot_info.get('username', 'PriceTrackerBot')}\n"
            f"📅 <b>Čas:</b> <code>{now_str}</code>"
        )
        msg_resp = await self.send_message(test_text)
        return {
            "ok": True,
            "bot": bot_info,
            "message_id": msg_resp.get("result", {}).get("message_id"),
        }


class EmailNotifier:
    """SMTP Email notifier."""

    def __init__(self) -> None:
        """Initialize email notifier from settings."""
        self.enabled = settings.email_enabled and bool(
            settings.smtp_host and settings.smtp_to and settings.smtp_user
        )
        self.host = settings.smtp_host
        self.port = settings.smtp_port
        self.user = settings.smtp_user
        self.password = settings.smtp_password
        self.to_email = settings.smtp_to

    def _send_sync(self, subject: str, body: str) -> bool:
        """Synchronously send email via SMTP."""
        if not self.enabled:
            return False

        msg = email.message.EmailMessage()
        msg["Subject"] = subject
        msg["From"] = self.user
        msg["To"] = self.to_email
        msg.set_content(body)

        try:
            with smtplib.SMTP(self.host, self.port, timeout=10) as server:
                server.starttls()
                if self.password:
                    server.login(self.user, self.password)
                server.send_message(msg)
            logger.info("Email alert sent successfully to %s", self.to_email)
            return True
        except Exception as e:
            logger.error("Failed to send email alert: %s", e)
            return False

    async def send_email(self, subject: str, body: str) -> bool:
        """Send email asynchronously using a worker thread."""
        return await asyncio.to_thread(self._send_sync, subject, body)


class NotificationService:
    """Unified notification manager handling cooldowns and dispatching."""

    def __init__(self) -> None:
        """Initialize NotificationService with Telegram and Email notifiers."""
        self.telegram = TelegramNotifier()
        self.email = EmailNotifier()
        # Cache to prevent alert spam: {product_id: last_alerted_price}
        self._last_alerted_prices: dict[int, float] = {}

    def should_alert(
        self,
        product_id: int,
        new_price: float,
        target_price: Optional[float],
    ) -> bool:
        """Determine whether an alert should be dispatched.

        Triggers when:
        1. target_price is defined.
        2. new_price <= target_price.
        3. No alert was sent yet, or the price dropped even lower than last alert.
        """
        if target_price is None or new_price is None:
            return False

        if new_price > target_price:
            # Reset alert tracker if price went back above target
            self._last_alerted_prices.pop(product_id, None)
            return False

        last_alerted = self._last_alerted_prices.get(product_id)
        if last_alerted is None:
            return True

        # Re-alert only if price dropped further
        return new_price < last_alerted

    async def notify_target_reached(self, alert: AlertPayload) -> dict[str, Any]:
        """Dispatch notifications across enabled channels."""
        self._last_alerted_prices[alert.product_id] = alert.new_price

        diff = alert.target_price - alert.new_price
        drop_pct = (diff / alert.target_price * 100) if alert.target_price else 0.0

        escaped_name = html.escape(alert.name)
        escaped_url = html.escape(alert.url)

        old_str = f"{alert.old_price:.2f} {alert.currency}" if alert.old_price else "—"

        tg_text = (
            "🎯 <b>Cieľová cena dosiahnutá!</b>\n\n"
            f"📦 <b>Tovar:</b> {escaped_name}\n"
            f"💰 <b>Nová cena:</b> <code>{alert.new_price:.2f} {alert.currency}</code>\n"
            f"🎯 <b>Cieľová cena:</b> <code>{alert.target_price:.2f} {alert.currency}</code>\n"
            f"📉 <b>Pod cieľom o:</b> <b>{diff:.2f} {alert.currency}</b> ({drop_pct:.1f}%)\n"
            f"📊 <b>Pôvodná cena:</b> {old_str}\n\n"
            f'🛒 <a href="{escaped_url}">Prejsť na ponuku v e-shope</a>'
        )

        results: dict[str, Any] = {"telegram": None, "email": None}

        if self.telegram.enabled:
            try:
                results["telegram"] = await self.telegram.send_message(tg_text)
            except Exception as e:
                logger.error("Telegram alert failed: %s", e)
                results["telegram"] = {"ok": False, "error": str(e)}

        if self.email.enabled:
            email_body = (
                f"Cieľová cena tovaru {alert.name} bola dosiahnutá!\n\n"
                f"Nová cena: {alert.new_price:.2f} {alert.currency}\n"
                f"Cieľová cena: {alert.target_price:.2f} {alert.currency}\n"
                f"Odkaz: {alert.url}\n"
            )
            try:
                results["email"] = await self.email.send_email(
                    subject=f"Price Tracker: Zľava na {alert.name}",
                    body=email_body,
                )
            except Exception as e:
                logger.error("Email alert failed: %s", e)
                results["email"] = False

        return results


# Global singleton instance
notification_service = NotificationService()
