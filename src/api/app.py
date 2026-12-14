import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from src.config import settings
from src.database.session import init_db
from src.scraper.scheduler import ScrapeScheduler
from src.api.routes import products, prices, scraping, notifications

logger = logging.getLogger(__name__)

_IS_VERCEL = bool(os.getenv("VERCEL") or os.getenv("VERCEL_ENV"))
scheduler = None if _IS_VERCEL else ScrapeScheduler(settings.scrape_interval_minutes)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logging.basicConfig(level=getattr(logging, settings.log_level))
    logger.info("Starting Price Tracker...")
    init_db()
    if scheduler is not None:
        scheduler.start()
    yield
    # Shutdown
    if scheduler is not None:
        scheduler.stop()
    logger.info("Price Tracker stopped.")

def create_app() -> FastAPI:
    app = FastAPI(
        title="Price Tracker",
        description="Universal price tracking and monitoring service",
        version="1.0.0",
        lifespan=lifespan,
    )
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    app.include_router(products.router)
    app.include_router(prices.router)
    app.include_router(scraping.router)
    app.include_router(notifications.router)
    
    # Serve frontend
    frontend_dir = Path(__file__).resolve().parent.parent.parent / "frontend"
    if frontend_dir.exists():
        app.mount("/static", StaticFiles(directory=str(frontend_dir)), name="static")
        app.mount("/", StaticFiles(directory=str(frontend_dir), html=True), name="frontend")
    
    return app

app = create_app()
