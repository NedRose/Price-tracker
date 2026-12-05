"""Unit tests for notification service (Telegram and Email alerts)."""
import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from src.services.notifier import (
    AlertPayload,
    NotificationService,
    TelegramNotifier,
    EmailNotifier,
)


@pytest.mark.asyncio
async def test_telegram_send_message_success():
    """Test successful Telegram message sending with mocked httpx post."""
    notifier = TelegramNotifier(token="test_token", chat_id="123456", enabled=True)

    mock_resp = MagicMock()
    mock_resp.is_success = True
    mock_resp.json.return_value = {"ok": True, "result": {"message_id": 999}}

    with patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        mock_post.return_value = mock_resp
        result = await notifier.send_message("Test message")

        assert result["ok"] is True
        assert result["result"]["message_id"] == 999
        mock_post.assert_called_once()
        call_kwargs = mock_post.call_args.kwargs
        assert call_kwargs["json"]["chat_id"] == "123456"
        assert call_kwargs["json"]["text"] == "Test message"


@pytest.mark.asyncio
async def test_telegram_disabled():
    """Test that Telegram notifier does not send when disabled."""
    notifier = TelegramNotifier(token="test_token", chat_id="123456", enabled=False)

    with patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        result = await notifier.send_message("Should not be sent")
        assert result["ok"] is False
        mock_post.assert_not_called()


@pytest.mark.asyncio
async def test_telegram_test_connection_success():
    """Test test_connection verifies bot info and dispatches message."""
    notifier = TelegramNotifier(token="test_token", chat_id="123456", enabled=True)

    me_resp = MagicMock()
    me_resp.is_success = True
    me_resp.json.return_value = {"ok": True, "result": {"username": "TestBot", "id": 111}}

    msg_resp = MagicMock()
    msg_resp.is_success = True
    msg_resp.json.return_value = {"ok": True, "result": {"message_id": 42}}

    with patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get, \
         patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        mock_get.return_value = me_resp
        mock_post.return_value = msg_resp

        result = await notifier.test_connection()
        assert result["ok"] is True
        assert result["bot"]["username"] == "TestBot"
        assert result["message_id"] == 42


def test_notification_service_should_alert():
    """Test should_alert threshold logic and spam prevention."""
    svc = NotificationService()

    # 1. No target price -> no alert
    assert svc.should_alert(product_id=1, new_price=50.0, target_price=None) is False

    # 2. Price higher than target -> no alert
    assert svc.should_alert(product_id=1, new_price=60.0, target_price=50.0) is False

    # 3. Price equal to target -> should alert
    assert svc.should_alert(product_id=1, new_price=50.0, target_price=50.0) is True

    # Record that alert was sent at 50.0
    svc._last_alerted_prices[1] = 50.0

    # 4. Same price again -> should NOT alert (prevent spam)
    assert svc.should_alert(product_id=1, new_price=50.0, target_price=50.0) is False

    # 5. Price went up to 55 -> resets and does not alert
    assert svc.should_alert(product_id=1, new_price=55.0, target_price=50.0) is False

    # 6. Price drops lower than previous alert (45.0 < 50.0) -> should alert
    assert svc.should_alert(product_id=1, new_price=45.0, target_price=50.0) is True


@pytest.mark.asyncio
async def test_notification_service_notify_target_reached():
    """Test notify_target_reached dispatches to Telegram and Email."""
    svc = NotificationService()
    svc.telegram.enabled = True
    svc.telegram.send_message = AsyncMock(return_value={"ok": True})
    svc.email.enabled = True
    svc.email.send_email = AsyncMock(return_value=True)

    alert = AlertPayload(
        product_id=10,
        name="Test Book",
        url="https://example.com/book",
        new_price=39.99,
        old_price=49.99,
        target_price=45.00,
        currency="€",
    )

    results = await svc.notify_target_reached(alert)

    svc.telegram.send_message.assert_called_once()
    svc.email.send_email.assert_called_once()
    assert results["telegram"]["ok"] is True
    assert results["email"] is True
    assert svc._last_alerted_prices[10] == 39.99
