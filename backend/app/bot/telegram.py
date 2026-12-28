import html
import logging
from typing import Any

import httpx

from app.core.config import settings
from app.models.enums import OrderStatus
from app.models.order import Order

logger = logging.getLogger(__name__)

STATUS_LABELS: dict[OrderStatus, str] = {
    OrderStatus.NEW: "Новый",
    OrderStatus.CONFIRMED: "Подтверждён",
    OrderStatus.IN_PROGRESS: "В работе / Доставка",
    OrderStatus.COMPLETED: "Завершён",
    OrderStatus.CANCELLED: "Отменён",
}


def build_order_message(order: Order) -> str:
    customer = html.escape(f"{order.first_name} {order.last_name}".strip() or "Покупатель")
    phone = html.escape(order.phone)
    email = html.escape(order.email)
    status_label = STATUS_LABELS.get(order.status, order.status.value)

    if order.shipping_method.value == "pickup":
        delivery_block = (
            "🏬 <b>САМОВЫВОЗ</b>\n"
            f"• <b>Пункт:</b> {html.escape(order.pickup_point or 'Showroom Dafna')}"
        )
    else:
        parts = [order.city, order.street]
        addr_details = []
        if order.house:
            addr_details.append(f"д. {order.house}")
        if order.entrance:
            addr_details.append(f"под. {order.entrance}")
        if order.floor:
            addr_details.append(f"эт. {order.floor}")
        if order.apartment:
            addr_details.append(f"кв. {order.apartment}")
        addr_line = ", ".join([p for p in parts if p] + addr_details)
        delivery_block = (
            f"🚚 <b>ДОСТАВКА ({order.shipping_method.value})</b> — ${order.shipping_cost:.2f}\n"
            f"• <b>Адрес:</b> {html.escape(addr_line or '-')}"
        )
        if order.intercom:
            delivery_block += f"\n• <b>Домофон:</b> {html.escape(order.intercom)}"

    if order.notes:
        delivery_block += f"\n• <b>Комментарий:</b> <i>{html.escape(order.notes)}</i>"

    items_lines = []
    for idx, item in enumerate(order.items, start=1):
        color_part = f" | {html.escape(item.color)}" if item.color else ""
        line_sum = item.unit_price * item.quantity
        items_lines.append(
            f"{idx}. <b>{html.escape(item.product_name)}</b>\n"
            f"   └ {item.quantity} шт. × ${item.unit_price:.2f}{color_part} = <b>${line_sum:.2f}</b>"
        )
    items_block = "\n".join(items_lines)

    promo_line = (
        f"\n• <b>Промокод:</b> {html.escape(order.promo_code)} (-${order.discount_amount:.2f})"
        if order.promo_code
        else ""
    )

    return (
        "🛍 <b>ЗАКАЗ DAFNA</b>\n"
        "━━━━━━━━━━━━━━━━━━━━━━\n"
        f"🆔 <b>№:</b> <code>#{html.escape(order.order_num)}</code>\n"
        f"📌 <b>Статус:</b> <b>{status_label}</b>\n\n"
        "👤 <b>ПОКУПАТЕЛЬ</b>\n"
        f"• <b>ФИО:</b> {customer}\n"
        f"• <b>Тел:</b> <code>{phone}</code>\n"
        f"• <b>Email:</b> {email}\n\n"
        f"{delivery_block}\n\n"
        f"💳 <b>Оплата:</b> {html.escape(order.payment_method.value.upper())}{promo_line}\n\n"
        "🛒 <b>СОСТАВ ЗАКАЗА</b>\n"
        f"{items_block}\n"
        "━━━━━━━━━━━━━━━━━━━━━━\n"
        f"💰 <b>ИТОГО:</b> <b>${order.total_amount:.2f}</b>"
    )


def build_order_keyboard(order_id: int, status: OrderStatus) -> dict[str, Any] | None:
    if status in (OrderStatus.COMPLETED, OrderStatus.CANCELLED):
        return None
    buttons = []
    if status == OrderStatus.NEW:
        buttons.append(
            {"text": "✅ Подтвердить", "callback_data": f"order:{order_id}:confirmed"}
        )
        buttons.append(
            {"text": "🚚 В работу", "callback_data": f"order:{order_id}:in_progress"}
        )
        buttons.append(
            {"text": "❌ Отменить", "callback_data": f"order:{order_id}:cancelled"}
        )
    elif status == OrderStatus.CONFIRMED:
        buttons.append(
            {"text": "🚚 В работу", "callback_data": f"order:{order_id}:in_progress"}
        )
        buttons.append(
            {"text": "❌ Отменить", "callback_data": f"order:{order_id}:cancelled"}
        )
    elif status == OrderStatus.IN_PROGRESS:
        buttons.append(
            {"text": "🏁 Завершить", "callback_data": f"order:{order_id}:completed"}
        )
        buttons.append(
            {"text": "❌ Отменить", "callback_data": f"order:{order_id}:cancelled"}
        )
    return {"inline_keyboard": [buttons]} if buttons else None


def is_telegram_configured() -> bool:
    return bool(settings.TELEGRAM_BOT_TOKEN and settings.TELEGRAM_CHAT_ID)


def _bot_api_url(method: str) -> str:
    return f"https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}/{method}"


async def send_text_message(
    chat_id: str | int,
    text: str,
    reply_markup: dict[str, Any] | None = None,
) -> tuple[bool, int | None]:
    if not settings.TELEGRAM_BOT_TOKEN:
        logger.info("Telegram bot token not configured; skipping message to %s", chat_id)
        return False, None

    payload: dict[str, Any] = {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML",
    }
    if reply_markup:
        payload["reply_markup"] = reply_markup

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(_bot_api_url("sendMessage"), json=payload)
            data = resp.json()
            if resp.status_code == 200 and data.get("ok"):
                msg_id = data.get("result", {}).get("message_id")
                return True, int(msg_id) if msg_id is not None else None
            logger.warning("Telegram sendMessage failed: %s", data)
            return False, None
    except Exception as exc:
        logger.error("Telegram API error: %s", exc)
        return False, None


async def send_order_notification(order: Order) -> tuple[bool, int | None]:
    if not is_telegram_configured():
        logger.info("Telegram bot is not configured; skipping notification for %s", order.order_num)
        return False, None

    return await send_text_message(
        chat_id=settings.TELEGRAM_CHAT_ID,
        text=build_order_message(order),
        reply_markup=build_order_keyboard(order.id, order.status),
    )


async def edit_order_notification(
    order: Order,
    chat_id: str | int | None = None,
    message_id: int | None = None,
) -> bool:
    target_chat = chat_id or settings.TELEGRAM_CHAT_ID
    target_msg = message_id or order.telegram_message_id
    if not settings.TELEGRAM_BOT_TOKEN or not target_chat or not target_msg:
        return False

    keyboard = build_order_keyboard(order.id, order.status)
    payload: dict[str, Any] = {
        "chat_id": target_chat,
        "message_id": target_msg,
        "text": build_order_message(order),
        "parse_mode": "HTML",
        "reply_markup": keyboard if keyboard else {"inline_keyboard": []},
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(_bot_api_url("editMessageText"), json=payload)
            return resp.status_code == 200
    except Exception as exc:
        logger.warning("Telegram editMessageText failed: %s", exc)
        return False


async def answer_callback_query(callback_query_id: str, text: str) -> None:
    if not settings.TELEGRAM_BOT_TOKEN:
        return
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            await client.post(
                _bot_api_url("answerCallbackQuery"),
                json={"callback_query_id": callback_query_id, "text": text},
            )
    except Exception as exc:
        logger.warning("Telegram answerCallbackQuery failed: %s", exc)


# ---------------------------------------------------------------------------
# Notification helpers for upcoming quick-order & custom/B2B request endpoints
# ---------------------------------------------------------------------------

def build_quick_order_message(
    *,
    customer_name: str,
    phone: str,
    product_name: str,
    product_id: str | None = None,
    price: float | None = None,
    note: str | None = None,
) -> str:
    product_line = html.escape(product_name)
    if product_id:
        product_line += f" (<code>{html.escape(product_id)}</code>)"
    price_line = f"\n• <b>Цена:</b> ${price:.2f}" if price is not None else ""
    note_line = f"\n• <b>Комментарий:</b> <i>{html.escape(note)}</i>" if note else ""

    return (
        "⚡ <b>ЗАЯВКА: КУПИТЬ В 1 КЛИК</b>\n"
        "━━━━━━━━━━━━━━━━━━━━━━\n"
        f"• <b>Клиент:</b> {html.escape(customer_name)}\n"
        f"• <b>Телефон:</b> <code>{html.escape(phone)}</code>\n"
        f"• <b>Товар:</b> {product_line}"
        f"{price_line}{note_line}"
    )


async def send_quick_order_notification(
    *,
    customer_name: str,
    phone: str,
    product_name: str,
    product_id: str | None = None,
    price: float | None = None,
    note: str | None = None,
) -> tuple[bool, int | None]:
    """Send Telegram alert for a '1-Click Buy' lead (ready for future endpoint)."""
    if not is_telegram_configured():
        return False, None
    text = build_quick_order_message(
        customer_name=customer_name,
        phone=phone,
        product_name=product_name,
        product_id=product_id,
        price=price,
        note=note,
    )
    return await send_text_message(settings.TELEGRAM_CHAT_ID, text)


def build_custom_b2b_message(
    *,
    contact_name: str,
    phone: str,
    company: str | None = None,
    email: str | None = None,
    project_type: str = "Мебель на заказ / B2B",
    budget: str | None = None,
    details: str | None = None,
) -> str:
    company_line = f"\n• <b>Компания:</b> {html.escape(company)}" if company else ""
    email_line = f"\n• <b>Email:</b> {html.escape(email)}" if email else ""
    budget_line = f"\n• <b>Бюджет:</b> {html.escape(budget)}" if budget else ""
    details_line = f"\n• <b>Описание:</b> <i>{html.escape(details)}</i>" if details else ""

    return (
        "🏢 <b>ЗАЯВКА: МЕБЕЛЬ НА ЗАКАЗ / B2B</b>\n"
        "━━━━━━━━━━━━━━━━━━━━━━\n"
        f"• <b>Тип:</b> {html.escape(project_type)}\n"
        f"• <b>Контакт:</b> {html.escape(contact_name)}\n"
        f"• <b>Телефон:</b> <code>{html.escape(phone)}</code>"
        f"{company_line}{email_line}{budget_line}{details_line}"
    )


async def send_custom_b2b_notification(
    *,
    contact_name: str,
    phone: str,
    company: str | None = None,
    email: str | None = None,
    project_type: str = "Мебель на заказ / B2B",
    budget: str | None = None,
    details: str | None = None,
) -> tuple[bool, int | None]:
    """Send Telegram alert for custom furniture / B2B inquiry (ready for future endpoint)."""
    if not is_telegram_configured():
        return False, None
    text = build_custom_b2b_message(
        contact_name=contact_name,
        phone=phone,
        company=company,
        email=email,
        project_type=project_type,
        budget=budget,
        details=details,
    )
    return await send_text_message(settings.TELEGRAM_CHAT_ID, text)
