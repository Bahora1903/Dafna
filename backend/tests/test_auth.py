from fastapi.testclient import TestClient

from app.core.config import settings

API = settings.API_V1_PREFIX


def test_register_login_refresh_logout_and_me(client: TestClient):
    # Register
    reg = client.post(
        f"{API}/auth/register",
        json={
            "name": "Ali Valiyev",
            "email": "ali@example.com",
            "phone": "+998901112233",
            "password": "Password123!",
            "password_confirm": "Password123!",
        },
    )
    assert reg.status_code == 201, reg.text
    reg_data = reg.json()
    assert reg_data["user"]["email"] == "ali@example.com"
    assert reg_data["user"]["role"] == "user"
    access = reg_data["access_token"]
    refresh = reg_data["refresh_token"]

    # Duplicate email should return 409
    dup = client.post(
        f"{API}/auth/register",
        json={
            "name": "Ali Duplicate",
            "email": "ali@example.com",
            "password": "Password123!",
            "password_confirm": "Password123!",
        },
    )
    assert dup.status_code == 409

    # GET /me
    me = client.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {access}"})
    assert me.status_code == 200
    assert me.json()["name"] == "Ali Valiyev"

    # PATCH /me
    patched = client.patch(
        f"{API}/auth/me",
        headers={"Authorization": f"Bearer {access}"},
        json={"name": "Ali V."},
    )
    assert patched.status_code == 200
    assert patched.json()["name"] == "Ali V."

    # Refresh rotates token
    ref = client.post(f"{API}/auth/refresh", json={"refresh_token": refresh})
    assert ref.status_code == 200
    new_access = ref.json()["access_token"]
    new_refresh = ref.json()["refresh_token"]
    assert new_refresh != refresh

    # Old refresh token is now revoked
    old_ref = client.post(f"{API}/auth/refresh", json={"refresh_token": refresh})
    assert old_ref.status_code == 401

    # Logout revokes new refresh token
    out = client.post(
        f"{API}/auth/logout",
        headers={"Authorization": f"Bearer {new_access}"},
        json={"refresh_token": new_refresh},
    )
    assert out.status_code == 200
    after_logout = client.post(f"{API}/auth/refresh", json={"refresh_token": new_refresh})
    assert after_logout.status_code == 401


def test_me_requires_auth(client: TestClient):
    assert client.get(f"{API}/auth/me").status_code == 401
    assert client.get(f"{API}/auth/me", headers={"Authorization": "Bearer bad"}).status_code == 401


def test_register_password_mismatch_returns_422(client: TestClient):
    resp = client.post(
        f"{API}/auth/register",
        json={
            "name": "Test User",
            "email": "mismatch@example.com",
            "password": "Password123!",
            "password_confirm": "Different123!",
        },
    )
    assert resp.status_code == 422
