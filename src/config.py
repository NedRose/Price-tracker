"""Application configuration loaded from environment variables."""
import os
from dataclasses import dataclass, field
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")


def _is_vercel() -> bool:
    return bool(os.getenv("VERCEL") or os.getenv("VERCEL_ENV"))


def _default_database_url() -> str:
    """Resolve database URL, using /tmp for SQLite on Vercel's read-only filesystem."""
    env_url = os.getenv("DATABASE_URL")
    if env_url:
        return env_url
    if _is_vercel():
        return "sqlite:////tmp/prices.db"
    return f"sqlite:///{BASE_DIR / 'data' / 'prices.db'}"


@dataclass
class Settings:
    """Application settings with defaults."""

    database_url: str = field(default_factory=_default_database_url)
    scrape_interval_minutes: int = field(
        default_factory=lambda: int(os.getenv("SCRAPE_INTERVAL_MINUTES", "60"))
    )
    request_timeout_seconds: int = field(
        default_factory=lambda: int(os.getenv("REQUEST_TIMEOUT_SECONDS", "30"))
    )
    user_agent: str = field(
        default_factory=lambda: os.getenv(
            "USER_AGENT", "PriceTracker/1.0 (Educational Project)"
        )
    )
    log_level: str = field(
        default_factory=lambda: os.getenv("LOG_LEVEL", "INFO")
    )
    host: str = field(
        default_factory=lambda: os.getenv("HOST", "127.0.0.1")
    )
    port: int = field(
        default_factory=lambda: int(os.getenv("PORT", "8000"))
    )
    max_retries: int = field(
        default_factory=lambda: int(os.getenv("MAX_RETRIES", "3"))
    )
    telegram_bot_token: str = field(
        default_factory=lambda: os.getenv("TELEGRAM_BOT_TOKEN", "")
    )
    telegram_chat_id: str = field(
        default_factory=lambda: os.getenv("TELEGRAM_CHAT_ID", "")
    )
    telegram_enabled: bool = field(
        default_factory=lambda: os.getenv("TELEGRAM_ENABLED", "false").lower() in ("true", "1", "yes")
    )
    email_enabled: bool = field(
        default_factory=lambda: os.getenv("EMAIL_ENABLED", "false").lower() in ("true", "1", "yes")
    )
    smtp_host: str = field(
        default_factory=lambda: os.getenv("SMTP_HOST", "smtp.gmail.com")
    )
    smtp_port: int = field(
        default_factory=lambda: int(os.getenv("SMTP_PORT", "587"))
    )
    smtp_user: str = field(
        default_factory=lambda: os.getenv("SMTP_USER", "")
    )
    smtp_password: str = field(
        default_factory=lambda: os.getenv("SMTP_PASSWORD", "")
    )
    smtp_to: str = field(
        default_factory=lambda: os.getenv("SMTP_TO", "")
    )

    def __post_init__(self) -> None:
        """Ensure necessary directories exist."""
        # Ensure data directory exists for SQLite
        if self.database_url.startswith("sqlite"):
            db_path = self.database_url.replace("sqlite:///", "")
            Path(db_path).parent.mkdir(parents=True, exist_ok=True)


settings = Settings()
