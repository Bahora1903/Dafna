from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.commerce import Favorite
from app.models.product import Product
from app.models.user import User
from app.schemas.catalog import ProductOut
from app.services import catalog_service

router = APIRouter(prefix="/favorites", tags=["Favorites"])


@router.get("", response_model=list[ProductOut])
def list_favorites(
    lang: str = Query(default="ru", pattern=r"^(ru|uz|en)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = db.scalars(
        select(Favorite)
        .options(
            joinedload(Favorite.product).joinedload(Product.category),
            joinedload(Favorite.product).joinedload(Product.brand),
        )
        .where(Favorite.user_id == current_user.id)
    ).all()
    return [catalog_service.serialize_product(f.product, lang=lang) for f in rows]


@router.post("/{product_id}", status_code=status.HTTP_200_OK)
def toggle_favorite(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    catalog_service.get_product_or_404(db, product_id)
    existing = db.scalar(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.product_id == product_id,
        )
    )
    if existing:
        db.delete(existing)
        db.commit()
        return {"product_id": product_id, "favorited": False}

    db.add(Favorite(user_id=current_user.id, product_id=product_id))
    db.commit()
    return {"product_id": product_id, "favorited": True}


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = db.scalar(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.product_id == product_id,
        )
    )
    if existing is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Favorite not found")
    db.delete(existing)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
