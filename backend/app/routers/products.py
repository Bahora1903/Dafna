from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_optional_user, require_staff
from app.models.enums import ProductStatus, UserRole
from app.models.product import Product
from app.models.user import User
from app.schemas.catalog import ProductCreate, ProductListResponse, ProductOut, ProductUpdate
from app.services import catalog_service

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=ProductListResponse)
def list_products(
    search: str | None = Query(default=None),
    category_id: int | None = Query(default=None),
    category: str | None = Query(default=None),
    brand_id: int | None = Query(default=None),
    brand: str | None = Query(default=None),
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    status_filter: ProductStatus | None = Query(default=None, alias="status"),
    best_sellers: bool | None = Query(default=None),
    sort_by: str = Query(
        default="popular",
        pattern=r"^(popular|price_asc|price_desc|low_high|high_low|newest)$",
    ),
    limit: int = Query(default=24, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    is_staff = current_user is not None and current_user.role in (UserRole.ADMIN, UserRole.MANAGER)
    effective_status = status_filter if is_staff else ProductStatus.ACTIVE
    items, total = catalog_service.list_products(
        db,
        search=search,
        category_id=category_id,
        category=category,
        brand_id=brand_id,
        brand=brand,
        min_price=min_price,
        max_price=max_price,
        status_filter=effective_status,
        best_sellers=best_sellers,
        sort_by=sort_by,
        limit=limit,
        offset=offset,
        lang=lang,
    )
    return ProductListResponse(items=items, total=total, limit=limit, offset=offset)


@router.get("/compare", response_model=list[ProductOut])
def compare_products(
    ids: str = Query(..., description="Comma-separated product IDs"),
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    id_list = [pid.strip() for pid in ids.split(",") if pid.strip()]
    if not id_list:
        return []
    is_staff = current_user is not None and current_user.role in (UserRole.ADMIN, UserRole.MANAGER)
    stmt = (
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.brand))
        .where(Product.id.in_(id_list))
    )
    if not is_staff:
        stmt = stmt.where(Product.status != ProductStatus.DRAFT)
    rows = db.scalars(stmt).all()
    by_id = {p.id: catalog_service.serialize_product(p, lang=lang) for p in rows}
    return [by_id[pid] for pid in id_list if pid in by_id]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(
    product_id: str,
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    product = catalog_service.get_product_or_404(db, product_id)
    is_staff = current_user is not None and current_user.role in (UserRole.ADMIN, UserRole.MANAGER)
    if product.status == ProductStatus.DRAFT and not is_staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{product_id}' not found",
        )
    return catalog_service.serialize_product(product, lang=lang)


@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_staff),
):
    return catalog_service.create_product(db, data, actor)


@router.patch("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: str,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_staff),
):
    return catalog_service.update_product(db, product_id, data, actor)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    actor: User = Depends(require_staff),
):
    catalog_service.delete_product(db, product_id, actor)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
