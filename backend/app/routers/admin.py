from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_admin
from app.models.enums import UserRole
from app.models.user import User
from app.schemas.admin import (
    AdminUserListResponse,
    DashboardStats,
    UserRoleUpdateRequest,
    UserToggleActiveResponse,
)
from app.schemas.auth import UserOut
from app.services import admin_service

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard(
    days: int = Query(default=30, ge=7, le=90),
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return admin_service.get_dashboard_stats(db, days=days)


@router.get("/users", response_model=AdminUserListResponse)
def list_users(
    search: str | None = Query(default=None),
    role: UserRole | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    users, total = admin_service.list_users(
        db, search=search, role=role, limit=limit, offset=offset
    )
    return AdminUserListResponse(
        items=[UserOut.model_validate(u) for u in users],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.patch("/users/{user_id}/role", response_model=UserOut)
def update_user_role(
    user_id: int,
    data: UserRoleUpdateRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return admin_service.update_user_role(db, user_id, data.role, admin)


@router.patch("/users/{user_id}/toggle-active", response_model=UserToggleActiveResponse)
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    user = admin_service.toggle_user_active(db, user_id, admin)
    state = "activated" if user.is_active else "deactivated"
    return UserToggleActiveResponse(
        id=user.id,
        email=user.email,
        is_active=user.is_active,
        message=f"User account {state}",
    )
