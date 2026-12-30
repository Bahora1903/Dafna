from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.commerce import PickupPoint
from app.schemas.commerce import PickupPointOut

router = APIRouter(prefix="/pickup-points", tags=["Pickup Points"])


@router.get("", response_model=list[PickupPointOut])
def list_pickup_points(db: Session = Depends(get_db)):
    return list(
        db.scalars(
            select(PickupPoint).where(PickupPoint.is_active.is_(True)).order_by(PickupPoint.id)
        ).all()
    )
