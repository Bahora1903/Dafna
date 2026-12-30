from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.enums import ProductStatus


class CategoryBase(BaseModel):
    key: str = Field(..., min_length=2, max_length=80, pattern=r"^[a-z0-9_-]+$")
    name: str = Field(..., min_length=2, max_length=120)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    key: str | None = Field(default=None, min_length=2, max_length=80, pattern=r"^[a-z0-9_-]+$")
    name: str | None = Field(default=None, min_length=2, max_length=120)


class CategoryOut(CategoryBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


class BrandBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)


class BrandCreate(BrandBase):
    pass


class BrandUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)


class BrandOut(BrandBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


class ProductSpecs(BaseModel):
    dimensions: str | None = None
    material: str | None = None
    filling: str | None = None
    origin: str | None = None
    warranty: str | None = None


class ProductCreate(BaseModel):
    id: str = Field(..., min_length=2, max_length=120, pattern=r"^[a-z0-9-]+$")
    category_id: int
    brand_id: int
    name: str = Field(..., min_length=2, max_length=200)
    name_ru: str | None = None
    name_uz: str | None = None
    name_en: str | None = None
    desc: str = Field(default="")
    desc_ru: str | None = None
    desc_uz: str | None = None
    desc_en: str | None = None
    price: float = Field(..., gt=0)
    discount_percent: int = Field(default=0, ge=0, le=90)
    rating: float = Field(default=0.0, ge=0.0, le=5.0)
    reviews_count: int = Field(default=0, ge=0)
    in_stock: bool = True
    status: ProductStatus = ProductStatus.ACTIVE
    is_best_seller: bool = False
    image: str = Field(..., min_length=1, max_length=500)
    image2: str | None = Field(default=None, max_length=500)
    colors: list[str] = Field(default_factory=list)
    color_hex: list[str] = Field(default_factory=list)
    specs: ProductSpecs = Field(default_factory=ProductSpecs)

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        s = v.strip()
        if not s:
            raise ValueError("Product name cannot be empty")
        return s


class ProductUpdate(BaseModel):
    category_id: int | None = None
    brand_id: int | None = None
    name: str | None = Field(default=None, min_length=2, max_length=200)
    name_ru: str | None = None
    name_uz: str | None = None
    name_en: str | None = None
    desc: str | None = None
    desc_ru: str | None = None
    desc_uz: str | None = None
    desc_en: str | None = None
    price: float | None = Field(default=None, gt=0)
    discount_percent: int | None = Field(default=None, ge=0, le=90)
    rating: float | None = Field(default=None, ge=0.0, le=5.0)
    reviews_count: int | None = Field(default=None, ge=0)
    in_stock: bool | None = None
    status: ProductStatus | None = None
    is_best_seller: bool | None = None
    image: str | None = Field(default=None, min_length=1, max_length=500)
    image2: str | None = Field(default=None, max_length=500)
    colors: list[str] | None = None
    color_hex: list[str] | None = None
    specs: ProductSpecs | None = None


class ProductOut(BaseModel):
    id: str
    category: str
    category_key: str
    category_id: int
    brand: str
    brand_id: int
    owner_id: int | None = None
    name: str
    name_ru: str | None = None
    name_uz: str | None = None
    name_en: str | None = None
    desc: str
    desc_ru: str | None = None
    desc_uz: str | None = None
    desc_en: str | None = None
    price: float
    discount_percent: int
    rating: float
    reviews_count: int
    in_stock: bool
    status: ProductStatus
    is_best_seller: bool
    image: str
    image2: str | None = None
    colors: list[str]
    color_hex: list[str]
    specs: ProductSpecs
    created_at: datetime


class ProductListResponse(BaseModel):
    items: list[ProductOut]
    total: int
    limit: int
    offset: int
