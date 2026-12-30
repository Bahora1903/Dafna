from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect, status

from app.core.database import SessionLocal
from app.core.security import decode_token
from app.core.ws_manager import ws_manager
from app.models.user import User

router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/notifications")
async def notifications_ws(
    websocket: WebSocket,
    token: str | None = Query(default=None),
):
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    payload = decode_token(token, expected_type="access")
    if payload is None or not str(payload.get("sub", "")).isdigit():
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    user_id = int(payload["sub"])
    db = SessionLocal()
    try:
        user = db.get(User, user_id)
        if user is None or not user.is_active:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return
        role = user.role.value
    finally:
        db.close()

    await ws_manager.connect(websocket, user_id=user_id, role=role)
    await websocket.send_json(
        {
            "event": "connected",
            "user_id": user_id,
            "role": role,
        }
    )
    try:
        while True:
            text = await websocket.receive_text()
            if text.strip().lower() == "ping":
                await websocket.send_json({"event": "pong"})
    except WebSocketDisconnect:
        await ws_manager.disconnect(websocket, user_id=user_id)
    except Exception:
        await ws_manager.disconnect(websocket, user_id=user_id)
