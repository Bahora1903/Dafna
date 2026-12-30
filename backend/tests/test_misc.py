from fastapi.testclient import TestClient

from app.core.config import settings

API = settings.API_V1_PREFIX


def test_health_pickup_promo_newsletter(client: TestClient):
    assert client.get(f"{API}/health").json() == {"status": "ok"}

    pickups = client.get(f"{API}/pickup-points")
    assert pickups.status_code == 200
    assert len(pickups.json()) == 4

    promo = client.post(f"{API}/promo/validate", json={"code": "dafna15", "subtotal": 200})
    assert promo.status_code == 200
    assert promo.json()["valid"] is True
    assert promo.json()["discount_amount"] == 30.0

    bad_promo = client.post(f"{API}/promo/validate", json={"code": "NOPE", "subtotal": 200})
    assert bad_promo.status_code == 200
    assert bad_promo.json()["valid"] is False

    sub1 = client.post(f"{API}/newsletter", json={"email": "news@example.com"})
    assert sub1.status_code == 201
    assert sub1.json()["subscribed"] is True
    sub2 = client.post(f"{API}/newsletter", json={"email": "news@example.com"})
    assert sub2.status_code == 201


def test_addresses_favorites_cart(client: TestClient, user_headers: dict[str, str]):
    # Guest blocked
    assert client.get(f"{API}/cart").status_code == 401
    assert client.get(f"{API}/favorites").status_code == 401
    assert client.get(f"{API}/addresses").status_code == 401

    # Favorites toggle
    fav1 = client.post(f"{API}/favorites/nordic-armchair", headers=user_headers)
    assert fav1.status_code == 200 and fav1.json()["favorited"] is True
    assert len(client.get(f"{API}/favorites", headers=user_headers).json()) == 1
    fav2 = client.post(f"{API}/favorites/nordic-armchair", headers=user_headers)
    assert fav2.status_code == 200 and fav2.json()["favorited"] is False

    # Cart add / update / clear
    c1 = client.post(
        f"{API}/cart/items",
        json={"product_id": "nordic-armchair", "color": "Light Grey", "quantity": 1},
        headers=user_headers,
    )
    assert c1.status_code == 201
    item_id = c1.json()["items"][0]["id"]
    assert c1.json()["count"] == 1

    c2 = client.patch(f"{API}/cart/items/{item_id}", json={"quantity": 3}, headers=user_headers)
    assert c2.status_code == 200
    assert c2.json()["count"] == 3
    assert c2.json()["total"] == 499.0 * 3

    assert client.delete(f"{API}/cart", headers=user_headers).status_code == 204
    assert client.get(f"{API}/cart", headers=user_headers).json()["count"] == 0

    # Addresses CRUD
    addr = client.post(
        f"{API}/addresses",
        json={"tag": "Studio", "street": "10 Test Street", "city": "Tashkent"},
        headers=user_headers,
    )
    assert addr.status_code == 201
    aid = addr.json()["id"]
    assert client.post(f"{API}/addresses/{aid}/default", headers=user_headers).json()["is_default"] is True
    assert client.delete(f"{API}/addresses/{aid}", headers=user_headers).status_code == 204


def test_websocket_notifications_connect_and_ping(client: TestClient, user_tokens: dict):
    token = user_tokens["access_token"]
    with client.websocket_connect(f"/ws/notifications?token={token}") as ws:
        welcome = ws.receive_json()
        assert welcome["event"] == "connected"
        assert welcome["role"] == "user"
        ws.send_text("ping")
        assert ws.receive_json() == {"event": "pong"}
