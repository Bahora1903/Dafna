# Dafna Furniture — Full-Stack E-Commerce

Полнофункциональный интернет-магазин мебели **Dafna**:
- **Frontend:** `dafna-app/` (React 19, Vite 8, Tailwind CSS 4, Recharts, React Router 7)
- **Backend:** `backend/` (FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL / SQLite, JWT Access + Refresh rotation, RBAC, Telegram Webhook, WebSockets, Pytest, Docker Compose)

---

## Быстрый запуск

### 1. Backend (Docker Compose — PostgreSQL + FastAPI)

```bash
cd backend
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
docker-compose up --build
```

Контейнер автоматически выполнит `alembic upgrade head`, `python -m app.seed` и запустит API на `http://localhost:8000` (Swagger: `http://localhost:8000/docs`).

### 2. Backend (Локально с SQLite)

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1    # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
Copy-Item .env.example .env
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend (`dafna-app`)

```bash
cd dafna-app
Copy-Item .env.example .env   # VITE_API_URL=http://localhost:8000
npm install
npm run dev                   # http://localhost:5173
```

---

## Роли и тестовые аккаунты

| Роль | Email | Пароль | Возможности |
| :--- | :--- | :--- | :--- |
| **admin** | `admin@dafna.uz` | `Admin123!` | Полный доступ: `/admin`, KPI/графики, пользователи (роль/блокировка с защитой от самоблокировки), категории/бренды/товары, все заказы |
| **user** | `madina.karimova@gmail.com` | `DafnaUser123!` | Профиль `/profile`, адреса `/addresses`, серверная корзина и избранное, оформление заказов `/checkout` |
| **guest** | — | — | Главная, каталог, поиск, фильтры, карточка товара, сравнение, публичный трекинг заказа `GET /api/v1/orders/track/{order_num}` |

Демо-промокод: **`DAFNA15`** (скидка 15%).

---

## Основные проверки

- **Backend тесты:** `cd backend && pytest -v`
- **Миграции Alembic:** `alembic revision --autogenerate -m "..."` / `alembic upgrade head`
- **Frontend сборка:** `cd dafna-app && npm run build`

---

## Безопасность

> 🔐 Токен Telegram-бота удалён из фронтенда и перенесён в `backend/.env` (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET`). Обязательно перевыпустите старый токен в `@BotFather` перед деплоем.
