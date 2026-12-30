from datetime import datetime

from pydantic import BaseModel, Field

from app.models.enums import OrderStatus, UserRole
from app.schemas.auth import UserOut
from app.schemas.order import OrderOut


class DailyOrderStat(BaseModel):
    date: str
    orders_count: int
    revenue: float


class DailyUserStat(BaseModel):
    date: str
    users_count: int


class DashboardStats(BaseModel):
    total_users: int
    total_products: int
    total_orders: int
    total_revenue: float
    orders_by_status: dict[str, int]
    orders_series: list[DailyOrderStat]
    users_series: list[DailyUserStat]
    recent_orders: list[OrderOut]
    recent_users: list[UserOut]


class AdminUserListResponse(BaseModel):
    items: list[UserOut]
    total: int
    limit: int
    offset: int


class UserRoleUpdateRequest(BaseModel):
    role: UserRole


class UserToggleActiveResponse(BaseModel):
    id: int
    email: str
    is_active: bool
    message: str


class AdminOrderSummary(BaseModel):
    id: int
    order_num: str
    status: OrderStatus
    total_amount: float
    created_at: datetime
    items: list[str] = Field(default_factory=list)
