import html
import logging
from typing import Any

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.bot.telegram import (
    STATUS_LABELS,
    answer_callback_query,
    build_order_keyboard,
    build_order_message,
    edit_order_notification,
    send_text_message,
)
from app.core.config import settings
from app.core.ws_manager import ws_manager
from app.models.enums import OrderStatus, UserRole
from app.models.user import User
from app.services import order_service

logger = logging.getLogger(__name__)


def _find_linked_user(db: Session, telegram_user_id: int | None) -> User | None:
    if telegram_user_id is None:
        return None
    return db.scalar(select(User).where(User.telegram_id == telegram_user_id))


def _is_staff_authorized(
    db: Session,
    *,
    chat_id: str,
    telegram_user_id: int | None,
) -> bool:
    # 1. Explicit admin chat configured in .env
    if settings.TELEGRAM_CHAT_ID and chat_id == str(settings.TELEGRAM_CHAT_ID):
        return True
    # 2. User linked via telegram_id with admin/manager role
    user = _find_linked_user(db, telegram_user_id)
    if user and user.is_active and user.role in (UserRole.ADMIN, UserRole.MANAGER):
        return True
    return False


async def handle_command(db: Session, message: dict[str, Any]) -> dict[str, Any]:
    chat_id = str(message.get("chat", {}).get("id", ""))
    from_user = message.get("from") or {}
    tg_user_id = from_user.get("id")
    first_name = html.escape(str(from_user.get("first_name") or "пользователь"))
    text = str(message.get("text") or "").strip()

    if not chat_id or not text.startswith("/"):
        return {"ok": True, "ignored": True}

    command = text.split()[0].split("@")[0].lower()

    if command == "/start":
        authorized = _is_staff_authorized(db, chat_id=chat_id, telegram_user_id=tg_user_id)
        role_note = (
            "✅ Доступ администратора/менеджера активен. Используйте /orders для просмотра заказов."
            if authorized
            else (
                "ℹ️ Чтобы получать уведомления и управлять заказами, укажите ваш "
                f"Chat ID <code>{html.escape(chat_id)}</code> в <code>TELEGRAM_CHAT_ID</code> "
                "или привяжите <code>telegram_id</code> к учётной записи admin/manager."
            )
        )
        await send_text_message(
            chat_id,
            f"👋 Здравствуйте, <b>{first_name}</b>!\n"
            "Это бот управления заказами <b>Dafna Furniture</b>.\n\n"
            f"{role_note}\n\n"
            "Команды: /help, /orders",
        )
        return {"ok": True, "command": "/start", "authorized": authorized}

    if command == "/help":
        await send_text_message(
            chat_id,
            "📖 <b>Команды бота Dafna</b>\n\n"
            "• /start — приветствие и проверка доступа (Chat ID)\n"
            "• /help — список доступных команд\n"
            "• /orders — последние заказы с кнопками подтверждения, перевода в работу и отмены "
            "(только для admin/manager)",
        )
        return {"ok": True, "command": "/help"}

    if command == "/orders":
        if not _is_staff_authorized(db, chat_id=chat_id, telegram_user_id=tg_user_id):
            await send_text_message(
                chat_id,
                "⛔ У вас нет прав для просмотра заказов. "
                "Обратитесь к администратору для привязки <code>telegram_id</code>.",
            )
            return {"ok": False, "command": "/orders", "detail": "Unauthorized"}

        orders, total = order_service.list_all_orders(db, limit=5, offset=0)
        if not orders:
            await send_text_message(chat_id, "📭 Заказов пока нет.")
            return {"ok": True, "command": "/orders", "count": 0}

        await send_text_message(
            chat_id,
            f"📦 <b>Последние заказы</b> (показано {len(orders)} из {total}):",
        )
        for order in orders:
            await send_text_message(
                chat_id,
                build_order_message(order),
                reply_markup=build_order_keyboard(order.id, order.status),
            )
        return {"ok": True, "command": "/orders", "count": len(orders)}

    await send_text_message(chat_id, "Неизвестная команда. Используйте /help.")
    return {"ok": True, "command": command, "unknown": True}


async def handle_callback_query(db: Session, callback: dict[str, Any]) -> dict[str, Any]:
    callback_id = str(callback.get("id", ""))
    data_str = str(callback.get("data", ""))
    msg = callback.get("message") or {}
    chat_id = str(msg.get("chat", {}).get("id", ""))
    message_id = msg.get("message_id")
    from_user = callback.get("from") or {}
    tg_user_id = from_user.get("id")

    if not _is_staff_authorized(db, chat_id=chat_id, telegram_user_id=tg_user_id):
        await answer_callback_query(callback_id, "⛔ Нет прав для управления заказами")
        return {"ok": False, "detail": "Unauthorized"}

    parts = data_str.split(":")
    if len(parts) != 3 or parts[0] != "order" or not parts[1].isdigit():
        await answer_callback_query(callback_id, "Некорректная команда")
        return {"ok": False, "detail": "Invalid callback data"}

    order_id = int(parts[1])
    try:
        new_status = OrderStatus(parts[2])
    except ValueError:
        await answer_callback_query(callback_id, "Неизвестный статус")
        return {"ok": False, "detail": "Invalid status"}

    try:
        order = order_service.update_order_status(db, order_id, new_status)
    except HTTPException:
        await answer_callback_query(callback_id, "Заказ не найден")
        return {"ok": False, "detail": "Order not found"}

    await edit_order_notification(
        order,
        chat_id=chat_id or None,
        message_id=int(message_id) if message_id is not None else None,
    )
    await answer_callback_query(
        callback_id,
        f"Заказ #{order.order_num}: {STATUS_LABELS.get(new_status, new_status.value)}",
    )
    await ws_manager.notify_order_event(
        owner_user_id=order.user_id,
        payload={
            "event": "order_status_updated",
            "order_id": order.id,
            "order_num": order.order_num,
            "status": order.status.value,
            "source": "telegram",
        },
    )
    return {"ok": True, "order_id": order.id, "order_num": order.order_num, "status": order.status.value}


async def process_telegram_update(db: Session, update: dict[str, Any]) -> dict[str, Any]:
    if "callback_query" in update and isinstance(update["callback_query"], dict):
        return await handle_callback_query(db, update["callback_query"])

    message = update.get("message") or update.get("edited_message")
    if isinstance(message, dict) and message.get("text"):
        return await handle_command(db, message)

    return {"ok": True}
