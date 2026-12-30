"""Idempotent seed script for Dafna Furniture backend.

Usage:
    python -m app.seed
"""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models import (
    Address,
    Brand,
    Category,
    Order,
    OrderItem,
    OrderStatus,
    PaymentMethod,
    PickupPoint,
    Product,
    ProductStatus,
    PromoCode,
    ShippingMethod,
    User,
    UserRole,
)

SEED_JSON_PATH = Path(__file__).parent / "data" / "products_seed.json"

CATEGORIES = [
    {"key": "living_room", "name": "Living Room"},
    {"key": "bedroom", "name": "Bedroom"},
    {"key": "office", "name": "Office"},
    {"key": "outdoor", "name": "Outdoor"},
]

BRANDS = ["Dafna Premium", "Italy Design", "Nowy Styl", "AIKO"]

PICKUP_POINTS = [
    {"name": "Tashkent, Chilonzor, Qatortol 15 (Showroom Dafna)", "city": "Tashkent"},
    {"name": "Tashkent, Yunusobod, Amir Temur ko'chasi 108", "city": "Tashkent"},
    {"name": "Samarqand, Mirzo Ulug'bek ko'chasi 45", "city": "Samarqand"},
    {"name": "Buxoro, B. Naqshband ko'chasi 12", "city": "Buxoro"},
]

DEMO_ADDRESSES = [
    {"tag": "Home", "street": "12 Navoi Street, Apt 45", "city": "Tashkent", "is_default": True},
    {"tag": "Office", "street": "50 Amir Temur Avenue, 3rd Floor", "city": "Tashkent", "is_default": False},
    {"tag": "Cottage", "street": "77 Mountain Road, Bostanlyk", "city": "Tashkent Region", "is_default": False},
]


def seed_database(db: Session) -> dict[str, int]:
    counts = {"categories": 0, "brands": 0, "products": 0, "pickup_points": 0, "users": 0, "orders": 0}

    # 1. Categories
    cat_by_key: dict[str, Category] = {}
    for c in CATEGORIES:
        obj = db.scalar(select(Category).where(Category.key == c["key"]))
        if obj is None:
            obj = Category(key=c["key"], name=c["name"])
            db.add(obj)
            db.flush()
            counts["categories"] += 1
        cat_by_key[obj.key] = obj

    # 2. Brands
    brand_by_name: dict[str, Brand] = {}
    for b_name in BRANDS:
        obj = db.scalar(select(Brand).where(Brand.name == b_name))
        if obj is None:
            obj = Brand(name=b_name)
            db.add(obj)
            db.flush()
            counts["brands"] += 1
        brand_by_name[obj.name] = obj

    # 3. Admin & Demo User
    admin_email = settings.SEED_ADMIN_EMAIL.strip().lower()
    admin = db.scalar(select(User).where(User.email == admin_email))
    if admin is None:
        admin = User(
            name="Dafna Administrator",
            email=admin_email,
            phone="+998 78 555-33-55",
            password_hash=hash_password(settings.SEED_ADMIN_PASSWORD),
            role=UserRole.ADMIN,
            is_active=True,
            is_premium=True,
        )
        db.add(admin)
        db.flush()
        counts["users"] += 1

    demo_email = settings.SEED_DEMO_EMAIL.strip().lower()
    demo_user = db.scalar(select(User).where(User.email == demo_email))
    if demo_user is None:
        demo_user = User(
            name="Madina Karimova",
            email=demo_email,
            phone="+998 90 123-45-67",
            password_hash=hash_password(settings.SEED_DEMO_PASSWORD),
            role=UserRole.USER,
            is_active=True,
            is_premium=True,
            avatar_url="/images/user_avatar.jpg",
        )
        db.add(demo_user)
        db.flush()
        counts["users"] += 1

    # 4. Products (26 localized products)
    products_data = json.loads(SEED_JSON_PATH.read_text(encoding="utf-8"))
    for idx, p in enumerate(products_data):
        if db.get(Product, p["id"]) is not None:
            continue
        cat = cat_by_key[p["categoryKey"]]
        brand = brand_by_name[p["brand"]]
        specs = p.get("specs") or {}
        discount = 0 if p["id"] == "outdoor-set" else 20
        product = Product(
            id=p["id"],
            category_id=cat.id,
            brand_id=brand.id,
            owner_id=admin.id,
            name=p["name"],
            name_ru=p.get("name_ru") or p["name"],
            name_uz=p.get("name_uz") or p["name"],
            name_en=p.get("name_en") or p["name"],
            desc=p.get("desc", ""),
            desc_ru=p.get("desc_ru") or p.get("desc", ""),
            desc_uz=p.get("desc_uz") or p.get("desc", ""),
            desc_en=p.get("desc_en") or p.get("desc", ""),
            price=float(p["price"]),
            discount_percent=discount,
            rating=float(p.get("rating", 4.8)),
            reviews_count=int(p.get("reviewsCount", 0)),
            in_stock=bool(p.get("inStock", True)),
            status=ProductStatus.ACTIVE,
            is_best_seller=idx < 8,
            image=p["image"],
            image2=p.get("image2"),
            colors=p.get("colors", []),
            color_hex=p.get("colorHex", []),
            spec_dimensions=specs.get("dimensions"),
            spec_material=specs.get("material"),
            spec_filling=specs.get("filling"),
            spec_origin=specs.get("origin"),
            spec_warranty=specs.get("warranty"),
        )
        db.add(product)
        counts["products"] += 1
    db.flush()

    # 5. Pickup points
    for pt in PICKUP_POINTS:
        if db.scalar(select(PickupPoint).where(PickupPoint.name == pt["name"])) is None:
            db.add(PickupPoint(name=pt["name"], city=pt["city"], is_active=True))
            counts["pickup_points"] += 1

    # 6. Promo code DAFNA15
    if db.scalar(select(PromoCode).where(PromoCode.code == "DAFNA15")) is None:
        db.add(
            PromoCode(
                code="DAFNA15",
                discount_percent=15,
                is_active=True,
                expires_at=datetime.now(timezone.utc) + timedelta(days=365),
            )
        )

    # 7. Demo addresses (matching Addresses.jsx)
    existing_addrs = db.scalars(select(Address).where(Address.user_id == demo_user.id)).all()
    if not existing_addrs:
        for addr in DEMO_ADDRESSES:
            db.add(Address(user_id=demo_user.id, **addr))

    # 8. Demo orders (matching Profile.jsx)
    now = datetime.now(timezone.utc)
    demo_orders = [
        {
            "order_num": "AZ-90412",
            "product_id": "velvet-sofa",
            "product_name": "Синий Бархатный Диван",
            "color": "Azure Blue",
            "price": 1890.0,
            "shipping_cost": 0.0,
            "status": OrderStatus.IN_PROGRESS,
            "created_at": now - timedelta(days=2),
        },
        {
            "order_num": "AZ-88301",
            "product_id": "nordic-armchair",
            "product_name": "Кресло Nordic Comfort",
            "color": "Light Grey",
            "price": 499.0,
            "shipping_cost": 0.0,
            "status": OrderStatus.COMPLETED,
            "created_at": now - timedelta(days=10),
        },
    ]
    for o in demo_orders:
        if db.scalar(select(Order).where(Order.order_num == o["order_num"])) is not None:
            continue
        if db.get(Product, o["product_id"]) is None:
            continue
        db.add(
            Order(
                order_num=o["order_num"],
                user_id=demo_user.id,
                first_name="Madina",
                last_name="Karimova",
                phone="+998 90 123-45-67",
                email=demo_user.email,
                shipping_method=ShippingMethod.STANDARD,
                shipping_cost=o["shipping_cost"],
                city="Tashkent City",
                street="24 Navoi Avenue",
                house="24",
                apartment="45",
                payment_method=PaymentMethod.CLICK,
                subtotal=o["price"],
                discount_amount=0.0,
                total_amount=o["price"] + o["shipping_cost"],
                status=o["status"],
                created_at=o["created_at"],
                items=[
                    OrderItem(
                        product_id=o["product_id"],
                        product_name=o["product_name"],
                        color=o["color"],
                        unit_price=o["price"],
                        quantity=1,
                    )
                ],
            )
        )
        counts["orders"] += 1

    db.commit()
    return counts


def main() -> None:
    db = SessionLocal()
    try:
        counts = seed_database(db)
        print(f"Seed completed: {counts}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
