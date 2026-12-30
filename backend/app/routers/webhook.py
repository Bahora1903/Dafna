import hmac
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.bot.handlers import process_telegram_update
from app.core.config import settings
from app.core.database import get_db

router = APIRouter(prefix="/webhook", tags=["Webhook"])


@router.post("/telegram")
async def telegram_webhook(
    update: dict[str, Any],
    x_telegram_bot_api_secret_token: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    is_prod = settings.APP_ENV.strip().lower() == "production"
    require_secret = is_prod or bool(settings.TELEGRAM_BOT_TOKEN) or bool(settings.TELEGRAM_WEBHOOK_SECRET)

    if require_secret:
        if not settings.TELEGRAM_WEBHOOK_SECRET:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Telegram webhook secret is not configured",
            )
        provided = x_telegram_bot_api_secret_token or ""
        if not hmac.compare_digest(provided, settings.TELEGRAM_WEBHOOK_SECRET):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid Telegram webhook secret token",
            )

    return await process_telegram_update(db, update)
