"""Notification endpoints."""
import logging
from typing import Any

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from src.config import settings
from src.services.notifier import notification_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


class SendCustomMessageRequest(BaseModel):
    """Payload to send custom message via Telegram."""

    text: str = Field(..., min_length=1, description="Message text to send")


class NotificationStatusResponse(BaseModel):
    """Status of configured notification services."""

    telegram_enabled: bool
    telegram_bot_configured: bool
    telegram_chat_id_configured: bool
    email_enabled: bool
    smtp_host: str


@router.get("/status", response_model=NotificationStatusResponse)
async def get_notification_status() -> NotificationStatusResponse:
    """Return status of alert channels."""
    return NotificationStatusResponse(
        telegram_enabled=notification_service.telegram.enabled,
        telegram_bot_configured=bool(settings.telegram_bot_token),
        telegram_chat_id_configured=bool(settings.telegram_chat_id),
        email_enabled=notification_service.email.enabled,
        smtp_host=settings.smtp_host,
    )


@router.post("/test-telegram")
async def test_telegram_alert() -> dict[str, Any]:
    """Send a test message to configured Telegram bot and chat."""
    if not notification_service.telegram.token or not notification_service.telegram.chat_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Telegram bot token or chat ID is not configured in .env",
        )
    try:
        result = await notification_service.telegram.test_connection()
        if not result.get("ok"):
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=result.get("error", "Failed to connect to Telegram API"),
            )
        return {"success": True, "details": result}
    except Exception as e:
        logger.error("Test Telegram failed: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Telegram test failed: {e}",
        )


@router.post("/send")
async def send_custom_notification(payload: SendCustomMessageRequest) -> dict[str, Any]:
    """Send custom notification message to Telegram."""
    if not notification_service.telegram.enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Telegram notifier is disabled",
        )
    try:
        resp = await notification_service.telegram.send_message(payload.text)
        return {"success": True, "response": resp}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send message: {e}",
        )
