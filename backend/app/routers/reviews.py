from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends

from app.core.database import db
from app.dependencies.auth import require_roles
from app.models.enums import UserRole
from app.schemas.advanced import ReviewCreate
from app.services.helpers import normalize_document, oid

router = APIRouter(prefix="/reviews", tags=["reviews"])


@router.post("")
async def create_review(payload: ReviewCreate, user: dict = Depends(require_roles(UserRole.CONSUMER))) -> dict:
    data = payload.model_dump()
    data.update(
        {
            "shop_id": oid(payload.shop_id),
            "user_id": ObjectId(user["id"]),
            "created_at": datetime.utcnow(),
        }
    )
    result = await db.reviews.insert_one(data)

    avg = await db.reviews.aggregate([
        {"$match": {"shop_id": oid(payload.shop_id)}},
        {"$group": {"_id": "$shop_id", "avg": {"$avg": "$rating"}}},
    ]).to_list(length=1)
    if avg:
        await db.shops.update_one({"_id": oid(payload.shop_id)}, {"$set": {"avg_rating": round(avg[0]["avg"], 2)}})

    data["_id"] = result.inserted_id
    return normalize_document(data)


@router.get("/shop/{shop_id}")
async def list_shop_reviews(shop_id: str) -> dict:
    items = [normalize_document(item) async for item in db.reviews.find({"shop_id": oid(shop_id)}).sort("created_at", -1)]
    return {"items": items}
