// Direct browser calls to Telegram Bot API have been removed for security.
// Order notifications and inline buttons are now handled exclusively by the FastAPI backend
// via POST /api/v1/orders and POST /api/v1/webhook/telegram.
export async function sendTelegramOrder() {
  throw new Error('Telegram notifications are handled by the backend API (/api/v1/orders).');
}
