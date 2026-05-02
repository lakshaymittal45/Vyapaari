from fastapi import APIRouter, Depends

from app.core.database import db
from app.dependencies.auth import get_current_user
from app.services.helpers import normalize_document, oid

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("")
async def list_notifications(user: dict = Depends(get_current_user)) -> dict:
    rows = [
        normalize_document(item)
        async for item in db.notifications.find({"user_id": user["id"]}).sort("created_at", -1)
    ]
    return {"items": rows}


@router.patch("/{notification_id}/read")
async def mark_read(notification_id: str, user: dict = Depends(get_current_user)) -> dict:
    await db.notifications.update_one(
        {"_id": oid(notification_id), "user_id": user["id"]},
        {"$set": {"read": True}},
    )
    return {"message": "updated"}
