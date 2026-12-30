from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.routers import (
    addresses,
    admin,
    auth,
    brands,
    cart,
    categories,
    favorites,
    health,
    leads,
    newsletter,
    orders,
    pickup_points,
    products,
    promo,
    uploads,
    webhook,
    ws,
)

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploaded media files
app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")

# Versioned REST API (/api/v1/...)
api_v1 = APIRouter(prefix=settings.API_V1_PREFIX)
api_v1.include_router(health.router)
api_v1.include_router(auth.router)
api_v1.include_router(categories.router)
api_v1.include_router(brands.router)
api_v1.include_router(products.router)
api_v1.include_router(orders.router)
api_v1.include_router(addresses.router)
api_v1.include_router(favorites.router)
api_v1.include_router(cart.router)
api_v1.include_router(pickup_points.router)
api_v1.include_router(promo.router)
api_v1.include_router(newsletter.router)
api_v1.include_router(uploads.router)
api_v1.include_router(admin.router)
api_v1.include_router(leads.quick_orders_router)
api_v1.include_router(leads.b2b_requests_router)
api_v1.include_router(webhook.router)
app.include_router(api_v1)

# WebSocket route (/ws/notifications)
app.include_router(ws.router)


@app.get("/", tags=["Root"])
def root():
    return {
        "name": settings.APP_NAME,
        "version": "1.0.0",
        "docs": "/docs",
        "api_v1": settings.API_V1_PREFIX,
    }
