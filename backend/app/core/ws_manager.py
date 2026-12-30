import asyncio
from collections import defaultdict
from typing import Any

from fastapi import WebSocket


class ConnectionManager:
    """Tracks active WebSocket connections keyed by user_id and role."""

    def __init__(self) -> None:
        self._user_connections: dict[int, set[WebSocket]] = defaultdict(set)
        self._admin_connections: set[WebSocket] = set()
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket, user_id: int, role: str) -> None:
        await websocket.accept()
        async with self._lock:
            self._user_connections[user_id].add(websocket)
            if role in ("admin", "manager"):
                self._admin_connections.add(websocket)

    async def disconnect(self, websocket: WebSocket, user_id: int) -> None:
        async with self._lock:
            conns = self._user_connections.get(user_id)
            if conns:
                conns.discard(websocket)
                if not conns:
                    del self._user_connections[user_id]
            self._admin_connections.discard(websocket)

    async def _send_safe(self, sockets: list[WebSocket], message: dict[str, Any]) -> None:
        stale: list[WebSocket] = []
        for ws in sockets:
            try:
                await ws.send_json(message)
            except Exception:
                stale.append(ws)
        if stale:
            async with self._lock:
                for ws in stale:
                    self._admin_connections.discard(ws)
                    for uid in list(self._user_connections.keys()):
                        self._user_connections[uid].discard(ws)
                        if not self._user_connections[uid]:
                            del self._user_connections[uid]

    async def send_to_user(self, user_id: int, message: dict[str, Any]) -> None:
        async with self._lock:
            sockets = list(self._user_connections.get(user_id, set()))
        if sockets:
            await self._send_safe(sockets, message)

    async def broadcast_to_staff(self, message: dict[str, Any]) -> None:
        async with self._lock:
            sockets = list(self._admin_connections)
        if sockets:
            await self._send_safe(sockets, message)

    async def notify_order_event(
        self,
        owner_user_id: int | None,
        payload: dict[str, Any],
    ) -> None:
        """Send an order notification to both the order owner and staff (admin/manager)."""
        async with self._lock:
            targets: set[WebSocket] = set(self._admin_connections)
            if owner_user_id is not None:
                targets.update(self._user_connections.get(owner_user_id, set()))
        if targets:
            await self._send_safe(list(targets), payload)


ws_manager = ConnectionManager()
