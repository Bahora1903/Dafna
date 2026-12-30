from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_staff
from app.models.enums import LeadStatus
from app.models.user import User
from app.schemas.leads import (
    B2BRequestCreate,
    B2BRequestOut,
    LeadStatusUpdate,
    QuickOrderCreate,
    QuickOrderOut,
)
from app.services import leads_service

quick_orders_router = APIRouter(prefix="/quick-orders", tags=["Quick Orders"])
b2b_requests_router = APIRouter(prefix="/b2b-requests", tags=["B2B Requests"])


@quick_orders_router.post("", response_model=QuickOrderOut, status_code=status.HTTP_201_CREATED)
async def create_quick_order(data: QuickOrderCreate, db: Session = Depends(get_db)):
    return await leads_service.create_quick_order(db, data)


@quick_orders_router.get("", response_model=list[QuickOrderOut])
def list_quick_orders(
    status_filter: LeadStatus | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    _staff: User = Depends(require_staff),
):
    return leads_service.list_quick_orders(db, status_filter=status_filter)


@quick_orders_router.patch("/{lead_id}/status", response_model=QuickOrderOut)
async def update_quick_order_status(
    lead_id: int,
    data: LeadStatusUpdate,
    db: Session = Depends(get_db),
    _staff: User = Depends(require_staff),
):
    return await leads_service.update_quick_order_status(db, lead_id, data.status)


@b2b_requests_router.post("", response_model=B2BRequestOut, status_code=status.HTTP_201_CREATED)
async def create_b2b_request(data: B2BRequestCreate, db: Session = Depends(get_db)):
    return await leads_service.create_b2b_request(db, data)


@b2b_requests_router.get("", response_model=list[B2BRequestOut])
def list_b2b_requests(
    status_filter: LeadStatus | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    _staff: User = Depends(require_staff),
):
    return leads_service.list_b2b_requests(db, status_filter=status_filter)


@b2b_requests_router.patch("/{req_id}/status", response_model=B2BRequestOut)
async def update_b2b_request_status(
    req_id: int,
    data: LeadStatusUpdate,
    db: Session = Depends(get_db),
    _staff: User = Depends(require_staff),
):
    return await leads_service.update_b2b_request_status(db, req_id, data.status)
