from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.commerce import NewsletterSubscriber
from app.schemas.commerce import NewsletterRequest, NewsletterResponse

router = APIRouter(prefix="/newsletter", tags=["Newsletter"])


@router.post("", response_model=NewsletterResponse, status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(data: NewsletterRequest, db: Session = Depends(get_db)):
    email_norm = data.email.strip().lower()
    existing = db.scalar(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == email_norm)
    )
    if existing:
        return NewsletterResponse(
            subscribed=True,
            email=email_norm,
            message="Email is already subscribed",
        )
    db.add(NewsletterSubscriber(email=email_norm))
    db.commit()
    return NewsletterResponse(
        subscribed=True,
        email=email_norm,
        message="Successfully subscribed to Dafna newsletter",
    )
