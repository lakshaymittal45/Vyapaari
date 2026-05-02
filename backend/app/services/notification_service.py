from datetime import datetime

from app.core.database import db
from app.services.helpers import normalize_document
from app.websocket.manager import ws_manager


async def create_notification(user_id: str, title: str, body: str, role: str) -> dict:
    payload = {
        "user_id": user_id,
        "title": title,
        "body": body,
        "read": False,
        "created_at": datetime.utcnow(),
    }
    result = await db.notifications.insert_one(payload)
    payload["_id"] = result.inserted_id
    document = normalize_document(payload)
    await ws_manager.broadcast_user(role=role, user_id=user_id, event="notification:new", data=document)
    return document
