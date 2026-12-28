import io

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.config import Settings, settings

API = settings.API_V1_PREFIX


def test_production_secret_key_validator():
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            APP_ENV="production",
            SECRET_KEY="change-this-super-secret-key-at-least-32-characters-long",
        )
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            APP_ENV="production",
            SECRET_KEY="short-key",
        )
    ok = Settings(
        _env_file=None,
        APP_ENV="production",
        SECRET_KEY="a" * 40,
    )
    assert ok.APP_ENV == "production"


def test_webhook_fail_closed_when_secret_missing_with_bot_token(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
):
    monkeypatch.setattr(settings, "TELEGRAM_BOT_TOKEN", "dummy-token")
    monkeypatch.setattr(settings, "TELEGRAM_WEBHOOK_SECRET", "")
    resp = client.post(
        f"{API}/webhook/telegram",
        json={"message": {"chat": {"id": 1}, "text": "/start"}},
    )
    assert resp.status_code == 503


def test_public_catalog_hides_draft_products_while_staff_sees_all(
    client: TestClient, admin_headers: dict[str, str], user_headers: dict[str, str]
):
    cats = client.get(f"{API}/categories").json()
    brands = client.get(f"{API}/brands").json()
    created = client.post(
        f"{API}/products",
        headers=admin_headers,
        json={
            "id": "hidden-draft-item",
            "category_id": cats[0]["id"],
            "brand_id": brands[0]["id"],
            "name": "Hidden Draft Chair",
            "price": 199.0,
            "status": "draft",
            "image": "/images/nordic_armchair.jpg",
        },
    )
    assert created.status_code == 201

    guest_list = client.get(f"{API}/products?limit=100").json()["items"]
    assert all(p["id"] != "hidden-draft-item" for p in guest_list)

    user_list = client.get(f"{API}/products?limit=100", headers=user_headers).json()["items"]
    assert all(p["id"] != "hidden-draft-item" for p in user_list)

    admin_list = client.get(f"{API}/products?limit=100", headers=admin_headers).json()["items"]
    assert any(p["id"] == "hidden-draft-item" for p in admin_list)


def test_upload_rejects_spoofed_image_and_accepts_valid_png(
    client: TestClient, admin_headers: dict[str, str]
):
    # Fake JPEG (bad magic bytes)
    bad = client.post(
        f"{API}/uploads/image",
        headers=admin_headers,
        files={"file": ("evil.jpg", io.BytesIO(b"not an image"), "image/jpeg")},
    )
    assert bad.status_code == 400

    # Wrong content-type
    bad_ct = client.post(
        f"{API}/uploads/image",
        headers=admin_headers,
        files={"file": ("test.png", io.BytesIO(b"\x89PNG\r\n\x1a\n" + b"0" * 16), "text/plain")},
    )
    assert bad_ct.status_code == 400

    # Valid PNG magic bytes
    valid_png = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR" + b"\x00" * 16
    ok = client.post(
        f"{API}/uploads/image",
        headers=admin_headers,
        files={"file": ("ok.png", io.BytesIO(valid_png), "image/png")},
    )
    assert ok.status_code == 201
    assert ok.json()["url"].startswith("/uploads/products/")
