from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.commerce import CartItem
from app.models.product import Product
from app.models.user import User
from app.schemas.commerce import CartItemCreate, CartItemOut, CartItemUpdate, CartResponse
from app.services import catalog_service

router = APIRouter(prefix="/cart", tags=["Cart"])


def _build_cart_response(db: Session, user_id: int, lang: str = "ru") -> CartResponse:
    rows = db.scalars(
        select(CartItem)
        .options(
            joinedload(CartItem.product).joinedload(Product.category),
            joinedload(CartItem.product).joinedload(Product.brand),
        )
        .where(CartItem.user_id == user_id)
        .order_by(CartItem.id)
    ).all()

    items: list[CartItemOut] = []
    total = 0.0
    count = 0
    for row in rows:
        unit_price = float(row.product.price)
        line_total = round(unit_price * row.quantity, 2)
        total += line_total
        count += row.quantity
        items.append(
            CartItemOut(
                id=row.id,
                product_id=row.product_id,
                color=row.color,
                quantity=row.quantity,
                unit_price=unit_price,
                line_total=line_total,
                product=catalog_service.serialize_product(row.product, lang=lang),
            )
        )
    return CartResponse(items=items, count=count, total=round(total, 2))


@router.get("", response_model=CartResponse)
def get_cart(
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _build_cart_response(db, current_user.id, lang=lang)


@router.post("/items", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
def add_cart_item(
    data: CartItemCreate,
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = catalog_service.get_product_or_404(db, data.product_id)
    color = data.color.strip() if data.color else (product.colors[0] if product.colors else "")

    existing = db.scalar(
        select(CartItem).where(
            CartItem.user_id == current_user.id,
            CartItem.product_id == product.id,
            CartItem.color == color,
        )
    )
    if existing:
        existing.quantity = min(100, existing.quantity + data.quantity)
    else:
        db.add(
            CartItem(
                user_id=current_user.id,
                product_id=product.id,
                color=color,
                quantity=data.quantity,
            )
        )
    db.commit()
    return _build_cart_response(db, current_user.id, lang=lang)


@router.patch("/items/{item_id}", response_model=CartResponse)
def update_cart_item(
    item_id: int,
    data: CartItemUpdate,
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    row = db.get(CartItem, item_id)
    if row is None or row.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")
    row.quantity = data.quantity
    db.commit()
    return _build_cart_response(db, current_user.id, lang=lang)


@router.delete("/items/{item_id}", response_model=CartResponse)
def delete_cart_item(
    item_id: int,
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    row = db.get(CartItem, item_id)
    if row is None or row.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")
    db.delete(row)
    db.commit()
    return _build_cart_response(db, current_user.id, lang=lang)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = db.scalars(select(CartItem).where(CartItem.user_id == current_user.id)).all()
    for row in rows:
        db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
