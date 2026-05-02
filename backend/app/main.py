from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.core.database import init_indexes
from app.routers import admin, analytics, auth, helpdesk, notifications, offers, orders, products, recommendations, reviews, search, shops, subscriptions, users
from app.websocket.manager import ws_manager

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_indexes()
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(shops.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(admin.router)
app.include_router(search.router)
app.include_router(recommendations.router)
app.include_router(analytics.router)
app.include_router(helpdesk.router)
app.include_router(notifications.router)
app.include_router(offers.router)
app.include_router(reviews.router)
app.include_router(subscriptions.router)
Path("uploads").mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/health")
async def health_check() -> dict:
    return {"status": "ok"}


@app.websocket("/ws/{role}/{user_id}")
async def websocket_endpoint(websocket: WebSocket, role: str, user_id: str):
    await ws_manager.connect(websocket, role=role, user_id=user_id)
    try:
        while True:
            await websocket.receive_text()
    except Exception:
        ws_manager.disconnect(role=role, user_id=user_id, websocket=websocket)
