# Dafna Furniture API (Backend)

FastAPI backend for the Dafna Furniture store (`dafna-app`), built with SQLAlchemy 2.x, Alembic, Pydantic v2, JWT (Access + Refresh rotation), RBAC, Telegram Bot Webhook, WebSockets, Pytest, and Docker Compose.

---

## Quick Start (Docker Compose — PostgreSQL + Backend)

```bash
cd backend
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
docker-compose up --build
```

The container automatically runs:
1. `alembic upgrade head`
2. `python -m app.seed` (idempotent)
3. `uvicorn app.main:app --host 0.0.0.0 --port 8000`

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **Health check:** http://localhost:8000/api/v1/health
- **WebSocket:** `ws://localhost:8000/ws/notifications?token=<access_token>`

---

## Local Development (SQLite)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# Linux / macOS:
# source .venv/bin/activate

pip install -r requirements.txt
Copy-Item .env.example .env   # or: cp .env.example .env

# Run migrations
alembic upgrade head

# Seed 26 localized products (ru/uz/en), promo code DAFNA15, 4 pickup points, admin & demo user
python -m app.seed

# Start dev server
uvicorn app.main:app --reload --port 8000
```

---

## Alembic Migrations

```bash
# Apply all migrations
alembic upgrade head

# Generate a new migration after editing app/models/
alembic revision --autogenerate -m "describe change"

# Roll back one revision
alembic downgrade -1
```

---

## Tests (Pytest)

```bash
pytest -v
```

Tests run against an isolated temporary SQLite database (no production/local DB modified) and cover:
- Auth (`register`, `login`, `refresh` rotation, `logout`, `GET/PATCH /me`)
- RBAC (`401`/`403`, admin self-protection against demotion & blocking)
- Categories, Brands & Products CRUD + filtering, sorting, pagination, validation (`price > 0`)
- Orders (`POST` strictly `user` role, server-side pricing & `DAFNA15` promo calculation, `GET /my`, public non-PII `GET /track/{order_num}`, status update)
- Admin dashboard KPIs, daily dynamics series, user management
- Promo validation, pickup points, newsletter, Telegram webhook inline callbacks, WebSocket connection

---

## Default Seed Accounts

> ⚠️ Change passwords and `SECRET_KEY` in `.env` before deploying to production.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@dafna.uz` | `Admin123!` |
| **User (Demo)** | `madina.karimova@gmail.com` | `DafnaUser123!` |

Seeded promo code: **`DAFNA15`** (15% discount).

---

## Main API Endpoints (`/api/v1`)

- **Auth:** `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/me`, `POST /auth/me/avatar`
- **Catalog:** `GET/POST/PATCH/DELETE /categories`, `GET/POST/PATCH/DELETE /brands`, `GET /products` (`search`, `category_id`, `brand_id`, `min_price`, `max_price`, `sort_by`, `limit`, `offset`, `status`, `lang`), `GET /products/compare`, `GET/POST/PATCH/DELETE /products/{id}`
- **Orders:** `POST /orders` (`user`), `GET /orders/my` (`user`), `GET /orders` (`admin`/`manager`), `GET /orders/{id}` (owner/`admin`/`manager`), `PATCH /orders/{id}/status` (`admin`/`manager`), `GET /orders/track/{order_num}` (public, no PII)
- **User data:** `GET/POST/PATCH/DELETE /addresses` (+ `/addresses/{id}/default`), `GET/POST/DELETE /favorites`, `GET/POST/PATCH/DELETE /cart`
- **Commerce & Utility:** `GET /pickup-points`, `POST /promo/validate`, `POST /newsletter`, `POST /uploads/image` (`admin`/`manager`), `GET /health`
- **Admin:** `GET /admin/dashboard`, `GET /admin/users`, `PATCH /admin/users/{id}/role`, `PATCH /admin/users/{id}/toggle-active`
- **Integrations:** `POST /webhook/telegram`, `WS /ws/notifications?token=<access_token>`

---

## Telegram Webhook Setup

1. Set `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and `TELEGRAM_WEBHOOK_SECRET` in `backend/.env`.
2. For local testing over HTTPS, expose port `8000` with **ngrok** (or Cloudflared):
   ```bash
   ngrok http 8000
   ```
   Copy the generated `https://<subdomain>.ngrok-free.app` URL.
3. Register the webhook with Telegram (passing `secret_token` for `X-Telegram-Bot-Api-Secret-Token` validation):
   ```bash
   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{
       "url": "https://<subdomain>.ngrok-free.app/api/v1/webhook/telegram",
       "secret_token": "<TELEGRAM_WEBHOOK_SECRET>",
       "allowed_updates": ["message", "callback_query"]
     }'
   ```
4. Verify or remove the webhook:
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/getWebhookInfo"
   curl -X POST "https://api.telegram.org/bot<TOKEN>/deleteWebhook"
   ```

### Bot Commands & Inline Buttons
- `/start` — greeting and Chat ID / access status check.
- `/help` — lists available commands.
- `/orders` — shows the 5 most recent orders with inline buttons (requires `chat_id == TELEGRAM_CHAT_ID` or a linked `User.telegram_id` with role `admin`/`manager`).
- Inline buttons (`order:<id>:confirmed`, `order:<id>:in_progress`, `order:<id>:completed`, `order:<id>:cancelled`) update order status via `order_service`, edit the Telegram message, and broadcast updates over `WS /ws/notifications`.
- Helpers `send_quick_order_notification` and `send_custom_b2b_notification` are ready in `app/bot/telegram.py` for upcoming 1-click buy and custom/B2B request endpoints.

> 🔐 **Security note:** Rotate any previously committed/hardcoded bot token in `@BotFather` before deploying.
