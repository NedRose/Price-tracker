"""Application configuration loaded from environment variables."""
import os
from dataclasses import dataclass, field
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")


@dataclass
class Settings:
    """Application settings with defaults."""

    database_url: str = field(
        default_factory=lambda: os.getenv(
            "DATABASE_URL", f"sqlite:///{BASE_DIR / 'data' / 'prices.db'}"
        )
    )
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
        default_factory=lambda: os.getenv(
            "TELEGRAM_BOT_TOKEN", "8514548564:AAHgxESDI5PIXZXJoQ2Zdg6_y_2_KsIREt8"
        )
    )
    telegram_chat_id: str = field(
        default_factory=lambda: os.getenv("TELEGRAM_CHAT_ID", "7884830966")
    )
    telegram_enabled: bool = field(
        default_factory=lambda: os.getenv("TELEGRAM_ENABLED", "true").lower() in ("true", "1", "yes")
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
