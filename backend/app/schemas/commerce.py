from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.schemas.catalog import ProductOut


class AddressCreate(BaseModel):
    tag: str = Field(default="Home", min_length=1, max_length=50)
    street: str = Field(..., min_length=2, max_length=255)
    city: str = Field(..., min_length=2, max_length=120)
    is_default: bool = False


class AddressUpdate(BaseModel):
    tag: str | None = Field(default=None, min_length=1, max_length=50)
    street: str | None = Field(default=None, min_length=2, max_length=255)
    city: str | None = Field(default=None, min_length=2, max_length=120)
    is_default: bool | None = None


class AddressOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tag: str
    street: str
    city: str
    is_default: bool
    created_at: datetime


class CartItemCreate(BaseModel):
    product_id: str = Field(..., min_length=1)
    color: str = Field(default="", max_length=100)
    quantity: int = Field(default=1, ge=1, le=100)


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1, le=100)


class CartItemOut(BaseModel):
    id: int
    product_id: str
    color: str
    quantity: int
    unit_price: float
    line_total: float
    product: ProductOut


class CartResponse(BaseModel):
    items: list[CartItemOut]
    count: int
    total: float


class PickupPointOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    city: str
    is_active: bool


class PromoValidateRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=64)
    subtotal: float = Field(default=0.0, ge=0.0)


class PromoValidateResponse(BaseModel):
    valid: bool
    code: str
    discount_percent: int
    discount_amount: float
    message: str


class NewsletterRequest(BaseModel):
    email: EmailStr


class NewsletterResponse(BaseModel):
    subscribed: bool
    email: EmailStr
    message: str


class UploadResponse(BaseModel):
    url: str
    filename: str
