from fastapi.testclient import TestClient

from app.core.config import settings

API = settings.API_V1_PREFIX


def test_admin_dashboard_and_rbac(
    client: TestClient, user_headers: dict[str, str], admin_headers: dict[str, str]
):
    assert client.get(f"{API}/admin/dashboard").status_code == 401
    assert client.get(f"{API}/admin/dashboard", headers=user_headers).status_code == 403

    dash = client.get(f"{API}/admin/dashboard?days=7", headers=admin_headers)
    assert dash.status_code == 200
    data = dash.json()
    assert data["total_products"] == 26
    assert data["total_users"] >= 2
    assert data["total_orders"] >= 2
    assert len(data["orders_series"]) == 7
    assert len(data["users_series"]) == 7


def test_admin_user_management_and_self_protection(
    client: TestClient, admin_headers: dict[str, str], admin_tokens: dict, user_tokens: dict
):
    admin_id = admin_tokens["user"]["id"]
    demo_id = user_tokens["user"]["id"]

    # Admin cannot demote or deactivate self
    assert (
        client.patch(
            f"{API}/admin/users/{admin_id}/role",
            json={"role": "user"},
            headers=admin_headers,
        ).status_code
        == 400
    )
    assert (
        client.patch(
            f"{API}/admin/users/{admin_id}/toggle-active",
            headers=admin_headers,
        ).status_code
        == 400
    )

    # Admin can toggle demo user active status & restore
    t1 = client.patch(f"{API}/admin/users/{demo_id}/toggle-active", headers=admin_headers)
    assert t1.status_code == 200
    assert t1.json()["is_active"] is False

    t2 = client.patch(f"{API}/admin/users/{demo_id}/toggle-active", headers=admin_headers)
    assert t2.status_code == 200
    assert t2.json()["is_active"] is True

    # Admin can change demo user role to manager and back
    r1 = client.patch(
        f"{API}/admin/users/{demo_id}/role",
        json={"role": "manager"},
        headers=admin_headers,
    )
    assert r1.status_code == 200
    assert r1.json()["role"] == "manager"

    r2 = client.patch(
        f"{API}/admin/users/{demo_id}/role",
        json={"role": "user"},
        headers=admin_headers,
    )
    assert r2.status_code == 200
    assert r2.json()["role"] == "user"
