from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.enums import OrderStatus, PaymentMethod, ShippingMethod


class OrderItemCreate(BaseModel):
    product_id: str = Field(..., min_length=1)
    color: str = Field(default="", max_length=100)
    quantity: int = Field(..., ge=1, le=100)


class OrderCreate(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    phone: str = Field(..., min_length=5, max_length=50)
    email: EmailStr
    shipping_method: ShippingMethod = ShippingMethod.STANDARD
    pickup_point: str | None = Field(default=None, max_length=300)
    city: str | None = Field(default=None, max_length=120)
    street: str | None = Field(default=None, max_length=255)
    house: str | None = Field(default=None, max_length=50)
    entrance: str | None = Field(default=None, max_length=50)
    floor: str | None = Field(default=None, max_length=50)
    apartment: str | None = Field(default=None, max_length=50)
    intercom: str | None = Field(default=None, max_length=50)
    notes: str | None = Field(default=None, max_length=1000)
    payment_method: PaymentMethod = PaymentMethod.CLICK
    promo_code: str | None = Field(default=None, max_length=64)
    items: list[OrderItemCreate] = Field(..., min_length=1)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: str
    product_name: str
    color: str
    unit_price: float
    quantity: int


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_num: str
    user_id: int
    first_name: str
    last_name: str
    phone: str
    email: str
    shipping_method: ShippingMethod
    shipping_cost: float
    pickup_point: str | None = None
    city: str | None = None
    street: str | None = None
    house: str | None = None
    entrance: str | None = None
    floor: str | None = None
    apartment: str | None = None
    intercom: str | None = None
    notes: str | None = None
    payment_method: PaymentMethod
    promo_code: str | None = None
    subtotal: float
    discount_amount: float
    total_amount: float
    status: OrderStatus
    telegram_sent: bool
    created_at: datetime
    items: list[OrderItemOut] = Field(default_factory=list)


class OrderListResponse(BaseModel):
    items: list[OrderOut]
    total: int
    limit: int
    offset: int


class OrderTrackOut(BaseModel):
    order_num: str
    status: OrderStatus
    shipping_method: ShippingMethod
    estimated_delivery: str
    items_count: int
    total_amount: float
    created_at: datetime
