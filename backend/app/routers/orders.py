from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.bot.telegram import edit_order_notification, send_order_notification
from app.core.database import get_db
from app.core.deps import get_current_user, require_staff, require_user
from app.core.ws_manager import ws_manager
from app.models.enums import OrderStatus
from app.models.user import User
from app.schemas.order import (
    OrderCreate,
    OrderListResponse,
    OrderOut,
    OrderStatusUpdate,
    OrderTrackOut,
)
from app.services import order_service

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
async def create_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_user),
):
    order = order_service.create_order(db, data, current_user)

    sent, msg_id = await send_order_notification(order)
    if sent:
        order.telegram_sent = True
        order.telegram_message_id = msg_id
        db.commit()
        db.refresh(order)

    await ws_manager.notify_order_event(
        owner_user_id=order.user_id,
        payload={
            "event": "order_created",
            "order_id": order.id,
            "order_num": order.order_num,
            "status": order.status.value,
            "total_amount": order.total_amount,
        },
    )
    return order


@router.get("/my", response_model=list[OrderOut])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return order_service.list_user_orders(db, current_user.id)


@router.get("/track/{order_num}", response_model=OrderTrackOut)
def track_order(order_num: str, db: Session = Depends(get_db)):
    """Public order tracking endpoint — returns non-PII status and ETA only."""
    return order_service.track_order_public(db, order_num)


@router.get("", response_model=OrderListResponse)
def list_orders(
    status_filter: OrderStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _staff: User = Depends(require_staff),
):
    items, total = order_service.list_all_orders(
        db, status_filter=status_filter, limit=limit, offset=offset
    )
    return OrderListResponse(items=items, total=total, limit=limit, offset=offset)


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = order_service.get_order_by_id(db, order_id)
    order_service.ensure_can_view_order(order, current_user)
    return order


@router.patch("/{order_id}/status", response_model=OrderOut)
async def change_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    _staff: User = Depends(require_staff),
):
    order = order_service.update_order_status(db, order_id, data.status)
    await edit_order_notification(order)
    await ws_manager.notify_order_event(
        owner_user_id=order.user_id,
        payload={
            "event": "order_status_updated",
            "order_id": order.id,
            "order_num": order.order_num,
            "status": order.status.value,
            "total_amount": order.total_amount,
        },
    )
    return order
