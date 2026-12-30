from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.commerce import PromoValidateRequest, PromoValidateResponse
from app.services.order_service import validate_promo_code

router = APIRouter(prefix="/promo", tags=["Promo"])


@router.post("/validate", response_model=PromoValidateResponse)
def validate_promo(data: PromoValidateRequest, db: Session = Depends(get_db)):
    promo, discount_amount = validate_promo_code(db, data.code, data.subtotal)
    if promo is None:
        return PromoValidateResponse(
            valid=False,
            code=data.code.strip().upper(),
            discount_percent=0,
            discount_amount=0.0,
            message="Invalid or expired promo code. Try DAFNA15.",
        )
    return PromoValidateResponse(
        valid=True,
        code=promo.code,
        discount_percent=promo.discount_percent,
        discount_amount=discount_amount,
        message=f"Promo code {promo.code} ({promo.discount_percent}%) applied",
    )
