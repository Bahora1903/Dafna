from fastapi import HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.bot.telegram import send_custom_b2b_notification, send_quick_order_notification
from app.core.ws_manager import ws_manager
from app.models.enums import LeadStatus
from app.models.leads import B2BRequest, QuickOrder
from app.models.product import Product
from app.schemas.leads import B2BRequestCreate, QuickOrderCreate


async def create_quick_order(db: Session, data: QuickOrderCreate) -> QuickOrder:
    product_name = data.product_name.strip()
    price = data.price
    product_id = data.product_id.strip() if data.product_id else None

    if product_id:
        product = db.get(Product, product_id)
        if product is not None:
            product_name = product.name_ru or product.name
            price = float(product.price)
        else:
            product_id = None

    row = QuickOrder(
        product_id=product_id,
        product_name=product_name,
        color=data.color.strip(),
        price=price,
        customer_name=data.customer_name.strip(),
        phone=data.phone.strip(),
        note=data.note.strip() if data.note else None,
        status=LeadStatus.NEW,
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    sent, _ = await send_quick_order_notification(
        customer_name=row.customer_name,
        phone=row.phone,
        product_name=f"{row.product_name} ({row.color})" if row.color else row.product_name,
        product_id=row.product_id,
        price=row.price,
        note=row.note,
    )
    if sent:
        row.telegram_sent = True
        db.commit()
        db.refresh(row)

    await ws_manager.broadcast_to_staff(
        {
            "event": "quick_order_created",
            "id": row.id,
            "product_name": row.product_name,
            "customer_name": row.customer_name,
            "status": row.status.value,
        }
    )
    return row


def list_quick_orders(db: Session, status_filter: LeadStatus | None = None) -> list[QuickOrder]:
    stmt = select(QuickOrder)
    if status_filter is not None:
        stmt = stmt.where(QuickOrder.status == status_filter)
    return list(db.scalars(stmt.order_by(desc(QuickOrder.created_at), desc(QuickOrder.id))).all())


async def update_quick_order_status(db: Session, lead_id: int, new_status: LeadStatus) -> QuickOrder:
    row = db.get(QuickOrder, lead_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quick order not found")
    row.status = new_status
    db.commit()
    db.refresh(row)
    await ws_manager.broadcast_to_staff(
        {
            "event": "quick_order_status_updated",
            "id": row.id,
            "status": row.status.value,
        }
    )
    return row


async def create_b2b_request(db: Session, data: B2BRequestCreate) -> B2BRequest:
    row = B2BRequest(
        contact_name=data.contact_name.strip(),
        company=data.company.strip(),
        phone=data.phone.strip(),
        email=data.email.strip().lower() if data.email else None,
        project_type=data.project_type.strip(),
        budget=data.budget.strip() if data.budget else None,
        details=data.details.strip() if data.details else None,
        status=LeadStatus.NEW,
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    sent, _ = await send_custom_b2b_notification(
        contact_name=row.contact_name,
        phone=row.phone,
        company=row.company,
        email=row.email,
        project_type=row.project_type,
        budget=row.budget,
        details=row.details,
    )
    if sent:
        row.telegram_sent = True
        db.commit()
        db.refresh(row)

    await ws_manager.broadcast_to_staff(
        {
            "event": "b2b_request_created",
            "id": row.id,
            "company": row.company,
            "contact_name": row.contact_name,
            "status": row.status.value,
        }
    )
    return row


def list_b2b_requests(db: Session, status_filter: LeadStatus | None = None) -> list[B2BRequest]:
    stmt = select(B2BRequest)
    if status_filter is not None:
        stmt = stmt.where(B2BRequest.status == status_filter)
    return list(db.scalars(stmt.order_by(desc(B2BRequest.created_at), desc(B2BRequest.id))).all())


async def update_b2b_request_status(db: Session, req_id: int, new_status: LeadStatus) -> B2BRequest:
    row = db.get(B2BRequest, req_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="B2B request not found")
    row.status = new_status
    db.commit()
    db.refresh(row)
    await ws_manager.broadcast_to_staff(
        {
            "event": "b2b_request_status_updated",
            "id": row.id,
            "status": row.status.value,
        }
    )
    return row
