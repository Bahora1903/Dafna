from unittest.mock import AsyncMock

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.enums import UserRole
from app.models.user import User

API = settings.API_V1_PREFIX
SECRET_HEADER = {"X-Telegram-Bot-Api-Secret-Token": "test-webhook-secret"}


def _create_user_order(client: TestClient, user_headers: dict[str, str]) -> dict:
    resp = client.post(
        f"{API}/orders",
        headers=user_headers,
        json={
            "first_name": "Madina",
            "last_name": "Karimova",
            "phone": "+998 90 123-45-67",
            "email": "madina.karimova@gmail.com",
            "shipping_method": "pickup",
            "pickup_point": "Showroom Dafna",
            "payment_method": "click",
            "items": [{"product_id": "nordic-armchair", "color": "Light Grey", "quantity": 1}],
        },
    )
    assert resp.status_code == 201, resp.text
    return resp.json()


def test_webhook_rejects_missing_or_invalid_secret(client: TestClient):
    assert (
        client.post(
            f"{API}/webhook/telegram",
            json={"message": {"chat": {"id": 123}, "text": "/start"}},
        ).status_code
        == 403
    )
    assert (
        client.post(
            f"{API}/webhook/telegram",
            json={"message": {"chat": {"id": 123}, "text": "/start"}},
            headers={"X-Telegram-Bot-Api-Secret-Token": "bad-secret"},
        ).status_code
        == 403
    )


def test_webhook_commands_and_telegram_id_rbac(
    client: TestClient,
    test_db_session: Session,
    monkeypatch,
):
    send_mock = AsyncMock(return_value=(True, 101))
    monkeypatch.setattr("app.bot.handlers.send_text_message", send_mock)

    # /start & /help work for any user
    r_start = client.post(
        f"{API}/webhook/telegram",
        headers=SECRET_HEADER,
        json={"message": {"chat": {"id": 555001}, "from": {"id": 555001, "first_name": "Guest"}, "text": "/start"}},
    )
    assert r_start.status_code == 200
    assert r_start.json()["command"] == "/start"
    assert r_start.json()["authorized"] is False

    r_help = client.post(
        f"{API}/webhook/telegram",
        headers=SECRET_HEADER,
        json={"message": {"chat": {"id": 555001}, "from": {"id": 555001}, "text": "/help"}},
    )
    assert r_help.status_code == 200
    assert r_help.json()["command"] == "/help"

    # /orders denied for unlinked Telegram user
    r_denied = client.post(
        f"{API}/webhook/telegram",
        headers=SECRET_HEADER,
        json={"message": {"chat": {"id": 555001}, "from": {"id": 555001}, "text": "/orders"}},
    )
    assert r_denied.status_code == 200
    assert r_denied.json()["ok"] is False
    assert r_denied.json()["detail"] == "Unauthorized"

    # Link telegram_id to admin user -> /orders succeeds
    admin = test_db_session.query(User).filter(User.role == UserRole.ADMIN).first()
    admin.telegram_id = 777999
    test_db_session.commit()

    r_allowed = client.post(
        f"{API}/webhook/telegram",
        headers=SECRET_HEADER,
        json={"message": {"chat": {"id": 777999}, "from": {"id": 777999, "first_name": "Admin"}, "text": "/orders"}},
    )
    assert r_allowed.status_code == 200
    assert r_allowed.json()["ok"] is True
    assert r_allowed.json()["count"] >= 2


def test_webhook_callback_transitions_and_ws_broadcast(
    client: TestClient,
    test_db_session: Session,
    user_headers: dict[str, str],
    monkeypatch,
):
    admin = test_db_session.query(User).filter(User.role == UserRole.ADMIN).first()
    admin.telegram_id = 888111
    test_db_session.commit()

    edit_mock = AsyncMock(return_value=True)
    answer_mock = AsyncMock(return_value=None)
    ws_mock = AsyncMock(return_value=None)
    monkeypatch.setattr("app.bot.handlers.edit_order_notification", edit_mock)
    monkeypatch.setattr("app.bot.handlers.answer_callback_query", answer_mock)
    monkeypatch.setattr("app.bot.handlers.ws_manager.notify_order_event", ws_mock)

    order = _create_user_order(client, user_headers)

    for target_status in ("confirmed", "in_progress", "cancelled"):
        resp = client.post(
            f"{API}/webhook/telegram",
            headers=SECRET_HEADER,
            json={
                "callback_query": {
                    "id": f"cb-{target_status}",
                    "from": {"id": 888111},
                    "message": {"message_id": 42, "chat": {"id": 888111}},
                    "data": f"order:{order['id']}:{target_status}",
                }
            },
        )
        assert resp.status_code == 200
        assert resp.json()["ok"] is True
        assert resp.json()["status"] == target_status

        track = client.get(f"{API}/orders/track/{order['order_num']}")
        assert track.json()["status"] == target_status

    assert edit_mock.await_count == 3
    assert answer_mock.await_count == 3
    # 1 event on order creation + 3 events on Telegram callback status updates
    assert ws_mock.await_count == 4
    events = [call.kwargs["payload"] for call in ws_mock.await_args_list]
    assert events[0]["event"] == "order_created"
    assert [e["status"] for e in events[1:]] == ["confirmed", "in_progress", "cancelled"]
    assert all(e.get("source") == "telegram" for e in events[1:])
