from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.commerce import Address
from app.models.user import User
from app.schemas.commerce import AddressCreate, AddressOut, AddressUpdate

router = APIRouter(prefix="/addresses", tags=["Addresses"])


@router.get("", response_model=list[AddressOut])
def list_addresses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list(
        db.scalars(
            select(Address)
            .where(Address.user_id == current_user.id)
            .order_by(desc(Address.is_default), desc(Address.created_at))
        ).all()
    )


@router.post("", response_model=AddressOut, status_code=status.HTTP_201_CREATED)
def create_address(
    data: AddressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_count = len(
        db.scalars(select(Address.id).where(Address.user_id == current_user.id)).all()
    )
    make_default = data.is_default or existing_count == 0
    if make_default:
        for addr in db.scalars(select(Address).where(Address.user_id == current_user.id)).all():
            addr.is_default = False

    addr = Address(
        user_id=current_user.id,
        tag=data.tag.strip(),
        street=data.street.strip(),
        city=data.city.strip(),
        is_default=make_default,
    )
    db.add(addr)
    db.commit()
    db.refresh(addr)
    return addr


@router.patch("/{address_id}", response_model=AddressOut)
def update_address(
    address_id: int,
    data: AddressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    addr = db.get(Address, address_id)
    if addr is None or addr.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Address not found")

    if data.is_default is True:
        for other in db.scalars(select(Address).where(Address.user_id == current_user.id)).all():
            other.is_default = False
        addr.is_default = True
    elif data.is_default is False:
        addr.is_default = False

    if data.tag is not None:
        addr.tag = data.tag.strip()
    if data.street is not None:
        addr.street = data.street.strip()
    if data.city is not None:
        addr.city = data.city.strip()

    db.commit()
    db.refresh(addr)
    return addr


@router.post("/{address_id}/default", response_model=AddressOut)
def set_default_address(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    addr = db.get(Address, address_id)
    if addr is None or addr.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Address not found")
    for other in db.scalars(select(Address).where(Address.user_id == current_user.id)).all():
        other.is_default = other.id == address_id
    db.commit()
    db.refresh(addr)
    return addr


@router.delete("/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_address(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    addr = db.get(Address, address_id)
    if addr is None or addr.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Address not found")
    was_default = addr.is_default
    db.delete(addr)
    db.flush()
    if was_default:
        replacement = db.scalar(
            select(Address).where(Address.user_id == current_user.id).order_by(Address.id)
        )
        if replacement:
            replacement.is_default = True
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
