from collections import defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import desc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.enums import OrderStatus, UserRole
from app.models.order import Order
from app.models.product import Product
from app.models.user import User
from app.schemas.admin import DailyOrderStat, DailyUserStat, DashboardStats
from app.schemas.auth import UserOut
from app.schemas.order import OrderOut


def get_dashboard_stats(db: Session, days: int = 30) -> DashboardStats:
    days = max(7, min(90, days))
    now = datetime.now(timezone.utc)
    start_dt = (now - timedelta(days=days - 1)).replace(hour=0, minute=0, second=0, microsecond=0)

    total_users = int(db.scalar(select(func.count(User.id))) or 0)
    total_products = int(db.scalar(select(func.count(Product.id))) or 0)
    total_orders = int(db.scalar(select(func.count(Order.id))) or 0)
    total_revenue = float(
        db.scalar(
            select(func.coalesce(func.sum(Order.total_amount), 0.0)).where(
                Order.status != OrderStatus.CANCELLED
            )
        )
        or 0.0
    )

    # Orders count by status
    orders_by_status: dict[str, int] = {s.value: 0 for s in OrderStatus}
    status_rows = db.execute(
        select(Order.status, func.count(Order.id)).group_by(Order.status)
    ).all()
    for st, cnt in status_rows:
        orders_by_status[st.value if hasattr(st, "value") else str(st)] = int(cnt)

    # Daily dynamics (done in Python so it works identically on SQLite & PostgreSQL)
    orders_in_range = db.scalars(select(Order).where(Order.created_at >= start_dt)).all()
    users_in_range = db.scalars(select(User).where(User.created_at >= start_dt)).all()

    order_buckets: dict[str, dict[str, float | int]] = defaultdict(
        lambda: {"count": 0, "revenue": 0.0}
    )
    for ord_row in orders_in_range:
        day_key = ord_row.created_at.strftime("%Y-%m-%d")
        order_buckets[day_key]["count"] = int(order_buckets[day_key]["count"]) + 1
        if ord_row.status != OrderStatus.CANCELLED:
            order_buckets[day_key]["revenue"] = float(order_buckets[day_key]["revenue"]) + float(
                ord_row.total_amount
            )

    user_buckets: dict[str, int] = defaultdict(int)
    for u_row in users_in_range:
        day_key = u_row.created_at.strftime("%Y-%m-%d")
        user_buckets[day_key] += 1

    orders_series: list[DailyOrderStat] = []
    users_series: list[DailyUserStat] = []
    for i in range(days):
        day = (start_dt + timedelta(days=i)).strftime("%Y-%m-%d")
        orders_series.append(
            DailyOrderStat(
                date=day,
                orders_count=int(order_buckets[day]["count"]),
                revenue=round(float(order_buckets[day]["revenue"]), 2),
            )
        )
        users_series.append(DailyUserStat(date=day, users_count=int(user_buckets[day])))

    recent_orders = (
        db.scalars(
            select(Order)
            .options(joinedload(Order.items))
            .order_by(desc(Order.created_at), desc(Order.id))
            .limit(10)
        )
        .unique()
        .all()
    )
    recent_users = db.scalars(
        select(User).order_by(desc(User.created_at), desc(User.id)).limit(10)
    ).all()

    return DashboardStats(
        total_users=total_users,
        total_products=total_products,
        total_orders=total_orders,
        total_revenue=round(total_revenue, 2),
        orders_by_status=orders_by_status,
        orders_series=orders_series,
        users_series=users_series,
        recent_orders=[OrderOut.model_validate(o) for o in recent_orders],
        recent_users=[UserOut.model_validate(u) for u in recent_users],
    )


def list_users(
    db: Session,
    *,
    search: str | None = None,
    role: UserRole | None = None,
    limit: int = 20,
    offset: int = 0,
) -> tuple[list[User], int]:
    stmt = select(User)
    count_stmt = select(func.count(User.id))
    conditions = []

    if search and search.strip():
        pattern = f"%{search.strip().lower()}%"
        conditions.append(
            or_(
                func.lower(User.name).like(pattern),
                func.lower(User.email).like(pattern),
                func.lower(User.phone).like(pattern),
            )
        )
    if role is not None:
        conditions.append(User.role == role)

    if conditions:
        stmt = stmt.where(*conditions)
        count_stmt = count_stmt.where(*conditions)

    total = int(db.scalar(count_stmt) or 0)
    users = db.scalars(stmt.order_by(desc(User.created_at)).offset(offset).limit(limit)).all()
    return list(users), total


def update_user_role(db: Session, user_id: int, new_role: UserRole, actor: User) -> User:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if target.id == actor.id and new_role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admins cannot demote themselves",
        )
    target.role = new_role
    db.commit()
    db.refresh(target)
    return target


def toggle_user_active(db: Session, user_id: int, actor: User) -> User:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if target.id == actor.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admins cannot block or deactivate themselves",
        )
    target.is_active = not target.is_active
    db.commit()
    db.refresh(target)
    return target
