from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.enums import UserRole
from app.models.user import RefreshToken, User
from app.schemas.auth import (
    LoginRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    TokenResponse,
    UserOut,
)


def _issue_tokens(db: Session, user: User) -> TokenResponse:
    access_token = create_access_token(user.id, user.role.value)
    refresh_token, jti, expires_at = create_refresh_token(user.id, user.role.value)

    db_token = RefreshToken(
        user_id=user.id,
        jti=jti,
        token_hash=hash_token(refresh_token),
        expires_at=expires_at,
        revoked=False,
    )
    db.add(db_token)
    db.commit()

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        user=UserOut.model_validate(user),
    )


def register_user(db: Session, data: RegisterRequest) -> TokenResponse:
    email_norm = data.email.strip().lower()
    phone_norm = data.phone.strip() if data.phone and data.phone.strip() else None

    filters = [User.email == email_norm]
    if phone_norm:
        filters.append(User.phone == phone_norm)

    existing = db.scalar(select(User).where(or_(*filters)))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email or phone already exists",
        )

    user = User(
        name=data.name.strip(),
        email=email_norm,
        phone=phone_norm,
        password_hash=hash_password(data.password),
        role=UserRole.USER,
        is_active=True,
        is_premium=False,
    )
    db.add(user)
    db.flush()
    return _issue_tokens(db, user)


def login_user(db: Session, data: LoginRequest) -> TokenResponse:
    email_norm = data.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email_norm))
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated",
        )
    return _issue_tokens(db, user)


def refresh_access_token(db: Session, refresh_token_str: str) -> TokenResponse:
    payload = decode_token(refresh_token_str, expected_type="refresh")
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )

    jti = payload.get("jti")
    sub = payload.get("sub")
    if not jti or not sub or not str(sub).isdigit():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token payload",
        )

    token_row = db.scalar(select(RefreshToken).where(RefreshToken.jti == jti))
    if (
        token_row is None
        or token_row.revoked
        or token_row.token_hash != hash_token(refresh_token_str)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has been revoked or is invalid",
        )

    expires_at = token_row.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        token_row.revoked = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token expired",
        )

    user = db.get(User, int(sub))
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or deactivated",
        )

    # Rotate refresh token
    token_row.revoked = True
    return _issue_tokens(db, user)


def logout_user(db: Session, user: User, refresh_token_str: str | None) -> None:
    if refresh_token_str:
        payload = decode_token(refresh_token_str, expected_type="refresh")
        if payload and payload.get("jti"):
            token_row = db.scalar(
                select(RefreshToken).where(
                    RefreshToken.jti == payload["jti"],
                    RefreshToken.user_id == user.id,
                )
            )
            if token_row:
                token_row.revoked = True
                db.commit()
                return
    # Fallback: revoke all active refresh tokens for this user
    tokens = db.scalars(
        select(RefreshToken).where(
            RefreshToken.user_id == user.id,
            RefreshToken.revoked.is_(False),
        )
    ).all()
    for t in tokens:
        t.revoked = True
    db.commit()


def update_profile(db: Session, user: User, data: ProfileUpdateRequest) -> User:
    if data.email is not None:
        new_email = data.email.strip().lower()
        if new_email != user.email:
            exists = db.scalar(select(User).where(User.email == new_email, User.id != user.id))
            if exists:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Email is already in use",
                )
            user.email = new_email

    if data.phone is not None:
        new_phone = data.phone.strip() or None
        if new_phone and new_phone != user.phone:
            exists = db.scalar(select(User).where(User.phone == new_phone, User.id != user.id))
            if exists:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Phone number is already in use",
                )
        user.phone = new_phone

    if data.name is not None:
        user.name = data.name.strip()

    db.commit()
    db.refresh(user)
    return user
