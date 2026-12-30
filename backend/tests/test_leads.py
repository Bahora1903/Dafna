from unittest.mock import AsyncMock

from fastapi.testclient import TestClient

from app.core.config import settings

API = settings.API_V1_PREFIX


def test_quick_order_create_validation_and_rbac(
    client: TestClient,
    user_headers: dict[str, str],
    admin_headers: dict[str, str],
    monkeypatch,
):
    tg_mock = AsyncMock(return_value=(True, 1))
    ws_mock = AsyncMock(return_value=None)
    monkeypatch.setattr("app.services.leads_service.send_quick_order_notification", tg_mock)
    monkeypatch.setattr("app.services.leads_service.ws_manager.broadcast_to_staff", ws_mock)

    # Validation: bad phone -> 422
    bad = client.post(
        f"{API}/quick-orders",
        json={
            "product_id": "nordic-armchair",
            "product_name": "Nordic Comfort Armchair",
            "customer_name": "Aziz",
            "phone": "123",
        },
    )
    assert bad.status_code == 422

    # Guest can submit quick order
    created = client.post(
        f"{API}/quick-orders",
        json={
            "product_id": "nordic-armchair",
            "product_name": "Nordic Comfort Armchair",
            "color": "Charcoal",
            "customer_name": "Aziz Karimov",
            "phone": "+998 90 555-11-22",
            "note": "Call after 18:00",
        },
    )
    assert created.status_code == 201, created.text
    lead = created.json()
    assert lead["price"] == 499.0  # server price override from DB
    assert lead["status"] == "new"
    assert lead["telegram_sent"] is True
    assert tg_mock.await_count == 1
    assert ws_mock.await_count == 1

    # RBAC: guest -> 401, user -> 403
    assert client.get(f"{API}/quick-orders").status_code == 401
    assert client.get(f"{API}/quick-orders", headers=user_headers).status_code == 403
    assert (
        client.patch(
            f"{API}/quick-orders/{lead['id']}/status",
            json={"status": "in_progress"},
            headers=user_headers,
        ).status_code
        == 403
    )

    # Admin can list and update status
    listed = client.get(f"{API}/quick-orders", headers=admin_headers)
    assert listed.status_code == 200
    assert any(item["id"] == lead["id"] for item in listed.json())

    upd = client.patch(
        f"{API}/quick-orders/{lead['id']}/status",
        json={"status": "completed"},
        headers=admin_headers,
    )
    assert upd.status_code == 200
    assert upd.json()["status"] == "completed"


def test_b2b_request_create_validation_and_rbac(
    client: TestClient,
    user_headers: dict[str, str],
    admin_headers: dict[str, str],
    monkeypatch,
):
    tg_mock = AsyncMock(return_value=(True, 2))
    ws_mock = AsyncMock(return_value=None)
    monkeypatch.setattr("app.services.leads_service.send_custom_b2b_notification", tg_mock)
    monkeypatch.setattr("app.services.leads_service.ws_manager.broadcast_to_staff", ws_mock)

    # Validation: missing/short company -> 422
    bad = client.post(
        f"{API}/b2b-requests",
        json={
            "contact_name": "Dilshod",
            "company": "A",
            "phone": "+998 90 123-45-67",
        },
    )
    assert bad.status_code == 422

    # Guest can submit B2B request
    created = client.post(
        f"{API}/b2b-requests",
        json={
            "contact_name": "Dilshod Rahimov",
            "company": "IT Park Hub LLC",
            "phone": "+998 97 777-88-99",
            "email": "dilshod@itpark.uz",
            "project_type": "Офисная мебель под ключ",
            "budget": "$25,000",
            "details": "40 рабочих мест + переговорная",
        },
    )
    assert created.status_code == 201, created.text
    req = created.json()
    assert req["company"] == "IT Park Hub LLC"
    assert req["status"] == "new"
    assert req["telegram_sent"] is True
    assert tg_mock.await_count == 1
    assert ws_mock.await_count == 1

    # RBAC: guest -> 401, user -> 403
    assert client.get(f"{API}/b2b-requests").status_code == 401
    assert client.get(f"{API}/b2b-requests", headers=user_headers).status_code == 403
    assert (
        client.patch(
            f"{API}/b2b-requests/{req['id']}/status",
            json={"status": "in_progress"},
            headers=user_headers,
        ).status_code
        == 403
    )

    # Admin can list and update status
    listed = client.get(f"{API}/b2b-requests", headers=admin_headers)
    assert listed.status_code == 200
    assert any(item["id"] == req["id"] for item in listed.json())

    upd = client.patch(
        f"{API}/b2b-requests/{req['id']}/status",
        json={"status": "in_progress"},
        headers=admin_headers,
    )
    assert upd.status_code == 200
    assert upd.json()["status"] == "in_progress"
