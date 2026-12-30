import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models.enums import LeadStatus

PHONE_RE = re.compile(r"^\+?[\d\s\-()]{7,20}$")


def _validate_phone(v: str) -> str:
    cleaned = v.strip()
    if not PHONE_RE.match(cleaned) or sum(ch.isdigit() for ch in cleaned) < 7:
        raise ValueError("Enter a valid phone number (at least 7 digits)")
    return cleaned


def _validate_non_empty(v: str, label: str) -> str:
    cleaned = v.strip()
    if len(cleaned) < 2:
        raise ValueError(f"{label} must be at least 2 characters long")
    return cleaned


class QuickOrderCreate(BaseModel):
    product_id: str | None = Field(default=None, max_length=120)
    product_name: str = Field(..., min_length=2, max_length=200)
    color: str = Field(default="", max_length=100)
    price: float | None = Field(default=None, gt=0)
    customer_name: str = Field(..., min_length=2, max_length=150)
    phone: str = Field(..., min_length=7, max_length=50)
    note: str | None = Field(default=None, max_length=1000)

    @field_validator("customer_name")
    @classmethod
    def check_customer_name(cls, v: str) -> str:
        return _validate_non_empty(v, "Customer name")

    @field_validator("product_name")
    @classmethod
    def check_product_name(cls, v: str) -> str:
        return _validate_non_empty(v, "Product name")

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return _validate_phone(v)


class QuickOrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: str | None = None
    product_name: str
    color: str
    price: float | None = None
    customer_name: str
    phone: str
    note: str | None = None
    status: LeadStatus
    telegram_sent: bool
    created_at: datetime


class B2BRequestCreate(BaseModel):
    contact_name: str = Field(..., min_length=2, max_length=150)
    company: str = Field(..., min_length=2, max_length=200)
    phone: str = Field(..., min_length=7, max_length=50)
    email: EmailStr | None = None
    project_type: str = Field(default="Мебель на заказ / B2B", min_length=2, max_length=150)
    budget: str | None = Field(default=None, max_length=120)
    details: str | None = Field(default=None, max_length=2000)

    @field_validator("contact_name")
    @classmethod
    def check_contact_name(cls, v: str) -> str:
        return _validate_non_empty(v, "Contact name")

    @field_validator("company")
    @classmethod
    def check_company(cls, v: str) -> str:
        return _validate_non_empty(v, "Company name")

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return _validate_phone(v)


class B2BRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    contact_name: str
    company: str
    phone: str
    email: str | None = None
    project_type: str
    budget: str | None = None
    details: str | None = None
    status: LeadStatus
    telegram_sent: bool
    created_at: datetime


class LeadStatusUpdate(BaseModel):
    status: LeadStatus
