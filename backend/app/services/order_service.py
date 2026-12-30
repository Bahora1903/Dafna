import random
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session, joinedload

from app.models.commerce import PromoCode
from app.models.enums import OrderStatus, ShippingMethod, UserRole
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.user import User
from app.schemas.order import OrderCreate, OrderTrackOut

SHIPPING_PRICES: dict[ShippingMethod, float] = {
    ShippingMethod.STANDARD: 20.0,
    ShippingMethod.EXPRESS: 50.0,
    ShippingMethod.REGIONAL: 100.0,
    ShippingMethod.PICKUP: 0.0,
}

ESTIMATED_DELIVERY: dict[ShippingMethod, str] = {
    ShippingMethod.PICKUP: "Pickup Today",
    ShippingMethod.EXPRESS: "1 Day",
    ShippingMethod.REGIONAL: "2-3 Days",
    ShippingMethod.STANDARD: "Within 3 Days",
}


def _generate_order_num(db: Session) -> str:
    for _ in range(25):
        candidate = f"AZ-{random.randint(10000, 99999)}"
        if db.scalar(select(Order.id).where(Order.order_num == candidate)) is None:
            return candidate
    return f"AZ-{int(datetime.now(timezone.utc).timestamp())}"


def validate_promo_code(db: Session, code: str, subtotal: float) -> tuple[PromoCode | None, float]:
    normalized = code.strip().upper()
    promo = db.scalar(select(PromoCode).where(PromoCode.code == normalized))
    if promo is None or not promo.is_active:
        return None, 0.0
    if promo.expires_at is not None:
        expires = promo.expires_at
        if expires.tzinfo is None:
            expires = expires.replace(tzinfo=timezone.utc)
        if expires < datetime.now(timezone.utc):
            return None, 0.0
    discount = round(subtotal * (promo.discount_percent / 100.0), 2)
    return promo, discount


def create_order(db: Session, data: OrderCreate, user: User) -> Order:
    # Validate destination fields based on shipping method
    if data.shipping_method == ShippingMethod.PICKUP:
        if not data.pickup_point or not data.pickup_point.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="pickup_point is required for pickup orders",
            )
    else:
        if not (data.street and data.house and data.apartment):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="street, house, and apartment are required for courier delivery",
            )

    subtotal = 0.0
    order_items: list[OrderItem] = []

    for item in data.items:
        product = db.get(Product, item.product_id)
        if product is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product '{item.product_id}' not found",
            )
        if not product.in_stock:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product '{product.name}' is currently out of stock",
            )
        chosen_color = item.color.strip() if item.color else (product.colors[0] if product.colors else "")
        unit_price = float(product.price)
        subtotal += unit_price * item.quantity
        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name_ru or product.name,
                color=chosen_color,
                unit_price=unit_price,
                quantity=item.quantity,
            )
        )

    subtotal = round(subtotal, 2)
    discount_amount = 0.0
    applied_code: str | None = None

    if data.promo_code and data.promo_code.strip():
        promo, discount_amount = validate_promo_code(db, data.promo_code, subtotal)
        if promo is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Promo code '{data.promo_code}' is invalid or expired",
            )
        applied_code = promo.code

    shipping_cost = SHIPPING_PRICES[data.shipping_method]
    total_amount = round(max(0.0, subtotal - discount_amount) + shipping_cost, 2)

    order = Order(
        order_num=_generate_order_num(db),
        user_id=user.id,
        first_name=data.first_name.strip(),
        last_name=data.last_name.strip(),
        phone=data.phone.strip(),
        email=data.email.strip().lower(),
        shipping_method=data.shipping_method,
        shipping_cost=shipping_cost,
        pickup_point=data.pickup_point.strip() if data.pickup_point else None,
        city=data.city.strip() if data.city else None,
        street=data.street.strip() if data.street else None,
        house=data.house.strip() if data.house else None,
        entrance=data.entrance.strip() if data.entrance else None,
        floor=data.floor.strip() if data.floor else None,
        apartment=data.apartment.strip() if data.apartment else None,
        intercom=data.intercom.strip() if data.intercom else None,
        notes=data.notes.strip() if data.notes else None,
        payment_method=data.payment_method,
        promo_code=applied_code,
        subtotal=subtotal,
        discount_amount=discount_amount,
        total_amount=total_amount,
        status=OrderStatus.NEW,
        items=order_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return get_order_by_id(db, order.id)


def get_order_by_id(db: Session, order_id: int) -> Order:
    order = db.scalar(
        select(Order).options(joinedload(Order.items)).where(Order.id == order_id)
    )
    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order id={order_id} not found",
        )
    return order


def ensure_can_view_order(order: Order, user: User) -> None:
    if user.role in (UserRole.ADMIN, UserRole.MANAGER):
        return
    if order.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this order",
        )


def list_user_orders(db: Session, user_id: int) -> list[Order]:
    return list(
        db.scalars(
            select(Order)
            .options(joinedload(Order.items))
            .where(Order.user_id == user_id)
            .order_by(desc(Order.created_at), desc(Order.id))
        ).unique().all()
    )


def list_all_orders(
    db: Session,
    *,
    status_filter: OrderStatus | None = None,
    limit: int = 20,
    offset: int = 0,
) -> tuple[list[Order], int]:
    stmt = select(Order).options(joinedload(Order.items))
    count_stmt = select(func.count(Order.id))

    if status_filter is not None:
        stmt = stmt.where(Order.status == status_filter)
        count_stmt = count_stmt.where(Order.status == status_filter)

    total = int(db.scalar(count_stmt) or 0)
    rows = db.scalars(
        stmt.order_by(desc(Order.created_at), desc(Order.id)).offset(offset).limit(limit)
    ).unique().all()
    return list(rows), total


def update_order_status(db: Session, order_id: int, new_status: OrderStatus) -> Order:
    order = get_order_by_id(db, order_id)
    order.status = new_status
    db.commit()
    return get_order_by_id(db, order_id)


def track_order_public(db: Session, order_num: str) -> OrderTrackOut:
    cleaned = order_num.strip().lstrip("#").upper()
    order = db.scalar(
        select(Order)
        .options(joinedload(Order.items))
        .where(func.upper(Order.order_num) == cleaned)
    )
    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order '{cleaned}' not found",
        )
    return OrderTrackOut(
        order_num=order.order_num,
        status=order.status,
        shipping_method=order.shipping_method,
        estimated_delivery=ESTIMATED_DELIVERY.get(order.shipping_method, "Within 3 Days"),
        items_count=sum(i.quantity for i in order.items),
        total_amount=order.total_amount,
        created_at=order.created_at,
    )
