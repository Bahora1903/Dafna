import { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from '../config/telegram';

/**
 * Builds a compact HTML-formatted message for Telegram Bot
 */
export function buildTelegramMessage({ formData, cartItems, shippingMethod, shippingCost, paymentMethod, totalAmount, orderNum, pickupPoint }) {
  const customerName = `${formData.firstName || ''} ${formData.lastName || ''}`.trim() || 'Покупатель';
  const phone = formData.phone || 'Не указан';
  const email = formData.email || '';
  const now = new Date();
  const dateStr = now.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const idStr = orderNum || `AZ-${Math.floor(10000 + Math.random() * 90000)}`;

  // Payment label
  let paymentLabel = 'CLICK';
  if (paymentMethod === 'payme') paymentLabel = 'Payme';
  if (paymentMethod === 'uzcard') paymentLabel = 'Card / Humo';

  // Shipping vs Pickup section formatting
  let deliverySection = '';

  if (shippingMethod === 'pickup') {
    deliverySection = `🏬 <b>САМОВЫВОЗ / ПУНКТ ВЫДАЧИ</b>
• <b>Тип:</b> Пункт выдачи (Бесплатно)
• <b>Шоурум:</b> 📍 <b>${pickupPoint || 'Ташкент, Чиланзар, ул. Катортол 15 (Showroom Dafna)'}</b>${formData.notes ? `\n• <b>Комментарий:</b> <i>${formData.notes}</i>` : ''}`;
  } else {
    let shippingTitle = 'Стандартная';
    if (shippingMethod === 'express') shippingTitle = 'Экспресс';
    if (shippingMethod === 'regional') shippingTitle = 'Региональная';
    const shippingText = `${shippingTitle} ($${shippingCost})`;

    const city = formData.city || 'Tashkent City';
    const street = formData.street || '';
    
    let addressDetails = [];
    if (formData.house) addressDetails.push(`Дом ${formData.house}`);
    if (formData.entrance) addressDetails.push(`под. ${formData.entrance}`);
    if (formData.floor) addressDetails.push(`этаж ${formData.floor}`);
    if (formData.apartment) addressDetails.push(`кв. ${formData.apartment}`);
    
    const addressLine = addressDetails.join(', ');

    deliverySection = `🚚 <b>ДОСТАВКА КУРЬЕРОМ</b>
• <b>Тип:</b> ${shippingText}
• <b>Город:</b> ${city}${street ? `\n• <b>Улица:</b> ${street}` : ''}${addressLine ? `\n• <b>Адрес:</b> ${addressLine}` : ''}${formData.intercom ? `\n• <b>Домофон:</b> ${formData.intercom}` : ''}${formData.notes ? `\n• <b>Комментарий:</b> <i>${formData.notes}</i>` : ''}`;
  }

  // Products formatting with index numbers and detail breakdown
  const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
  const itemsText = cartItems.map((item, idx) => {
    const icon = numberEmojis[idx] || '▫️';
    const name = item.name || 'Товар';
    const qty = item.quantity || 1;
    const color = item.color ? ` | 🎨 ${item.color}` : '';
    const itemTotal = (item.price * qty).toFixed(0);
    return `${icon} <b>${name}</b>\n   └ 📦 ${qty} шт. × $${item.price.toFixed(0)}${color} = <b>$${itemTotal}</b>`;
  }).join('\n\n');

  return `🛍 <b>НОВЫЙ ЗАКАЗ DAFNA</b>
━━━━━━━━━━━━━━━━━━━━━━
🆔 <b>Заказ №:</b> <code>#${idStr}</code>
📅 <b>Дата:</b> ${dateStr}

👤 <b>ПОКУПАТЕЛЬ</b>
• <b>ФИО:</b> ${customerName}
• <b>Тел:</b> <code>${phone}</code>${email ? `\n• <b>Email:</b> ${email}` : ''}

${deliverySection}

💳 <b>ОПЛАТА</b>
• <b>Способ:</b> <b>${paymentLabel}</b>

🛒 <b>СОСТАВ ЗАКАЗА</b>
━━━━━━━━━━━━━━━━━━━━━━
${itemsText}
━━━━━━━━━━━━━━━━━━━━━━
💰 <b>ИТОГО К ОПЛАТЕ:</b> <b>$${totalAmount.toFixed(0)}</b>`;
}

/**
 * Sends order data to Telegram Bot API using fetch with async/await and try/catch
 */
export async function sendTelegramOrder(orderData) {
  const text = buildTelegramMessage(orderData);
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text,
        parse_mode: 'HTML'
      })
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      let errorMsg = data.description || 'Не удалось отправить сообщение в Telegram';
      if (data.description && (data.description.includes('chat not found') || data.description.includes('bot was blocked'))) {
        errorMsg = 'Бот не может отправить сообщение. Администратору нужно один раз зайти в бот в Telegram и нажать /start!';
      }
      throw new Error(errorMsg);
    }

    return { success: true, data };
  } catch (error) {
    console.error("Telegram API Error:", error);
    return { success: false, error: error.message || 'Ошибка сети при отправке заказа' };
  }
}
