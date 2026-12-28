from fastapi.testclient import TestClient

from app.core.config import settings

API = settings.API_V1_PREFIX


def _order_payload(**overrides):
    base = {
        "first_name": "Madina",
        "last_name": "Karimova",
        "phone": "+998 90 123-45-67",
        "email": "madina.karimova@gmail.com",
        "shipping_method": "standard",
        "city": "Tashkent City",
        "street": "Chilonzor",
        "house": "15",
        "apartment": "48",
        "payment_method": "click",
        "promo_code": "DAFNA15",
        "items": [{"product_id": "nordic-armchair", "color": "Light Grey", "quantity": 2}],
    }
    base.update(overrides)
    return base


def test_create_order_strictly_user_role_and_server_pricing(
    client: TestClient, user_headers: dict[str, str], admin_headers: dict[str, str]
):
    # Guest -> 401
    assert client.post(f"{API}/orders", json=_order_payload()).status_code == 401

    # Admin -> 403 (strictly role=user per TZ §2 & §4.4)
    assert client.post(f"{API}/orders", json=_order_payload(), headers=admin_headers).status_code == 403

    # User -> 201 with server-calculated subtotal/discount/shipping
    resp = client.post(f"{API}/orders", json=_order_payload(), headers=user_headers)
    assert resp.status_code == 201, resp.text
    order = resp.json()
    # nordic-armchair is $499 * 2 = $998; DAFNA15 = 15% ($149.70); standard shipping = $20
    assert order["subtotal"] == 998.0
    assert order["discount_amount"] == 149.7
    assert order["shipping_cost"] == 20.0
    assert order["total_amount"] == round(998.0 - 149.7 + 20.0, 2)
    assert order["status"] == "new"

    # Public tracking endpoint (no PII like phone/email/street)
    track = client.get(f"{API}/orders/track/{order['order_num']}")
    assert track.status_code == 200
    track_data = track.json()
    assert track_data["order_num"] == order["order_num"]
    assert "phone" not in track_data
    assert "email" not in track_data
    assert "street" not in track_data

    # User sees own orders
    my = client.get(f"{API}/orders/my", headers=user_headers)
    assert my.status_code == 200
    assert any(o["order_num"] == order["order_num"] for o in my.json())

    # User cannot list all orders or change order status
    assert client.get(f"{API}/orders", headers=user_headers).status_code == 403
    assert (
        client.patch(
            f"{API}/orders/{order['id']}/status",
            json={"status": "confirmed"},
            headers=user_headers,
        ).status_code
        == 403
    )

    # Admin updates status
    upd = client.patch(
        f"{API}/orders/{order['id']}/status",
        json={"status": "confirmed"},
        headers=admin_headers,
    )
    assert upd.status_code == 200
    assert upd.json()["status"] == "confirmed"


def test_telegram_webhook_updates_order_status(
    client: TestClient,
    user_headers: dict[str, str],
    test_db_session,
):
    from app.models.enums import UserRole
    from app.models.user import User

    admin = test_db_session.query(User).filter(User.role == UserRole.ADMIN).first()
    admin.telegram_id = 999111
    test_db_session.commit()

    order = client.post(
        f"{API}/orders",
        json=_order_payload(shipping_method="pickup", pickup_point="Showroom Dafna", promo_code=None),
        headers=user_headers,
    ).json()

    # Invalid secret -> 403
    bad = client.post(
        f"{API}/webhook/telegram",
        json={
            "callback_query": {
                "id": "cb1",
                "from": {"id": 999111},
                "message": {"chat": {"id": 999111}},
                "data": f"order:{order['id']}:confirmed",
            }
        },
        headers={"X-Telegram-Bot-Api-Secret-Token": "wrong"},
    )
    assert bad.status_code == 403

    # Valid secret updates DB status
    ok = client.post(
        f"{API}/webhook/telegram",
        json={
            "callback_query": {
                "id": "cb2",
                "from": {"id": 999111},
                "message": {"chat": {"id": 999111}},
                "data": f"order:{order['id']}:confirmed",
            }
        },
        headers={"X-Telegram-Bot-Api-Secret-Token": "test-webhook-secret"},
    )
    assert ok.status_code == 200
    assert ok.json()["status"] == "confirmed"

    track = client.get(f"{API}/orders/track/{order['order_num']}")
    assert track.json()["status"] == "confirmed"
