from fastapi import HTTPException, status
from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.enums import ProductStatus, UserRole
from app.models.product import Brand, Category, Product
from app.models.user import User
from app.schemas.catalog import ProductCreate, ProductOut, ProductSpecs, ProductUpdate


def serialize_product(product: Product, lang: str = "en") -> ProductOut:
    lang_norm = (lang or "en").lower()
    if lang_norm == "ru":
        localized_name = product.name_ru or product.name
        localized_desc = product.desc_ru or product.desc
    elif lang_norm == "uz":
        localized_name = product.name_uz or product.name
        localized_desc = product.desc_uz or product.desc
    else:
        localized_name = product.name_en or product.name
        localized_desc = product.desc_en or product.desc

    return ProductOut(
        id=product.id,
        category=product.category.name if product.category else "",
        category_key=product.category.key if product.category else "",
        category_id=product.category_id,
        brand=product.brand.name if product.brand else "",
        brand_id=product.brand_id,
        owner_id=product.owner_id,
        name=localized_name,
        name_ru=product.name_ru,
        name_uz=product.name_uz,
        name_en=product.name_en,
        desc=localized_desc,
        desc_ru=product.desc_ru,
        desc_uz=product.desc_uz,
        desc_en=product.desc_en,
        price=product.price,
        discount_percent=product.discount_percent,
        rating=product.rating,
        reviews_count=product.reviews_count,
        in_stock=product.in_stock,
        status=product.status,
        is_best_seller=product.is_best_seller,
        image=product.image,
        image2=product.image2,
        colors=product.colors or [],
        color_hex=product.color_hex or [],
        specs=ProductSpecs(
            dimensions=product.spec_dimensions,
            material=product.spec_material,
            filling=product.spec_filling,
            origin=product.spec_origin,
            warranty=product.spec_warranty,
        ),
        created_at=product.created_at,
    )


def list_products(
    db: Session,
    *,
    search: str | None = None,
    category_id: int | None = None,
    category: str | None = None,
    brand_id: int | None = None,
    brand: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    status_filter: ProductStatus | None = None,
    best_sellers: bool | None = None,
    sort_by: str = "popular",
    limit: int = 24,
    offset: int = 0,
    lang: str = "en",
) -> tuple[list[ProductOut], int]:
    stmt = select(Product).options(joinedload(Product.category), joinedload(Product.brand))
    count_stmt = select(func.count(Product.id))

    conditions = []

    if search and search.strip():
        pattern = f"%{search.strip().lower()}%"
        conditions.append(
            or_(
                func.lower(Product.name).like(pattern),
                func.lower(Product.name_ru).like(pattern),
                func.lower(Product.name_uz).like(pattern),
                func.lower(Product.name_en).like(pattern),
                func.lower(Product.desc).like(pattern),
                func.lower(Product.desc_ru).like(pattern),
                func.lower(Product.desc_uz).like(pattern),
                func.lower(Product.desc_en).like(pattern),
            )
        )

    if category_id is not None:
        conditions.append(Product.category_id == category_id)
    elif category and category.lower() != "all":
        cat_obj = db.scalar(
            select(Category).where(
                or_(
                    func.lower(Category.key) == category.strip().lower(),
                    func.lower(Category.name) == category.strip().lower(),
                )
            )
        )
        if cat_obj is None:
            return [], 0
        conditions.append(Product.category_id == cat_obj.id)

    if brand_id is not None:
        conditions.append(Product.brand_id == brand_id)
    elif brand and brand.lower() != "all":
        brand_obj = db.scalar(
            select(Brand).where(func.lower(Brand.name) == brand.strip().lower())
        )
        if brand_obj is None:
            return [], 0
        conditions.append(Product.brand_id == brand_obj.id)

    if min_price is not None:
        conditions.append(Product.price >= min_price)
    if max_price is not None:
        conditions.append(Product.price <= max_price)
    if status_filter is not None:
        conditions.append(Product.status == status_filter)
    if best_sellers is not None:
        conditions.append(Product.is_best_seller.is_(best_sellers))

    if conditions:
        stmt = stmt.where(*conditions)
        count_stmt = count_stmt.where(*conditions)

    if sort_by in ("price_asc", "low_high"):
        stmt = stmt.order_by(asc(Product.price), asc(Product.id))
    elif sort_by in ("price_desc", "high_low"):
        stmt = stmt.order_by(desc(Product.price), asc(Product.id))
    elif sort_by == "newest":
        stmt = stmt.order_by(desc(Product.created_at), asc(Product.id))
    else:
        stmt = stmt.order_by(desc(Product.rating), desc(Product.reviews_count), asc(Product.id))

    total = int(db.scalar(count_stmt) or 0)
    rows = db.scalars(stmt.offset(offset).limit(limit)).all()
    return [serialize_product(p, lang=lang) for p in rows], total


def get_product_or_404(db: Session, product_id: str) -> Product:
    product = db.scalar(
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.brand))
        .where(Product.id == product_id)
    )
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{product_id}' not found",
        )
    return product


def _ensure_category_and_brand(db: Session, category_id: int | None, brand_id: int | None) -> None:
    if category_id is not None and db.get(Category, category_id) is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Category id={category_id} does not exist",
        )
    if brand_id is not None and db.get(Brand, brand_id) is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Brand id={brand_id} does not exist",
        )


def create_product(db: Session, data: ProductCreate, actor: User) -> ProductOut:
    if db.get(Product, data.id) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Product with id '{data.id}' already exists",
        )
    _ensure_category_and_brand(db, data.category_id, data.brand_id)

    product = Product(
        id=data.id,
        category_id=data.category_id,
        brand_id=data.brand_id,
        owner_id=actor.id,
        name=data.name,
        name_ru=data.name_ru or data.name,
        name_uz=data.name_uz or data.name,
        name_en=data.name_en or data.name,
        desc=data.desc,
        desc_ru=data.desc_ru or data.desc,
        desc_uz=data.desc_uz or data.desc,
        desc_en=data.desc_en or data.desc,
        price=data.price,
        discount_percent=data.discount_percent,
        rating=data.rating,
        reviews_count=data.reviews_count,
        in_stock=data.in_stock,
        status=data.status,
        is_best_seller=data.is_best_seller,
        image=data.image,
        image2=data.image2,
        colors=data.colors,
        color_hex=data.color_hex,
        spec_dimensions=data.specs.dimensions,
        spec_material=data.specs.material,
        spec_filling=data.specs.filling,
        spec_origin=data.specs.origin,
        spec_warranty=data.specs.warranty,
    )
    db.add(product)
    db.commit()
    return serialize_product(get_product_or_404(db, product.id))


def update_product(db: Session, product_id: str, data: ProductUpdate, actor: User) -> ProductOut:
    product = get_product_or_404(db, product_id)
    if actor.role != UserRole.ADMIN and product.owner_id not in (None, actor.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only edit your own products",
        )

    _ensure_category_and_brand(db, data.category_id, data.brand_id)

    updates = data.model_dump(exclude_unset=True, exclude={"specs"})
    for field, value in updates.items():
        setattr(product, field, value)

    if data.specs is not None:
        spec_updates = data.specs.model_dump(exclude_unset=True)
        for spec_key, spec_val in spec_updates.items():
            setattr(product, f"spec_{spec_key}", spec_val)

    db.commit()
    return serialize_product(get_product_or_404(db, product.id))


def delete_product(db: Session, product_id: str, actor: User) -> None:
    product = get_product_or_404(db, product_id)
    if actor.role != UserRole.ADMIN and product.owner_id not in (None, actor.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own products",
        )
    db.delete(product)
    db.commit()
