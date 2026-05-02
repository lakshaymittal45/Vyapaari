from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends

from app.core.database import db
from app.dependencies.auth import require_roles
from app.models.enums import UserRole
from app.schemas.advanced import OfferCreate
from app.services.helpers import normalize_document

router = APIRouter(prefix="/offers", tags=["offers"])


@router.post("")
async def create_offer(payload: OfferCreate, user: dict = Depends(require_roles(UserRole.ADMIN, UserRole.SHOPKEEPER))) -> dict:
    data = payload.model_dump()
    if data.get("shop_id"):
        data["shop_id"] = ObjectId(data["shop_id"])
    if data.get("product_id"):
        data["product_id"] = ObjectId(data["product_id"])
    data["created_at"] = datetime.utcnow()
    result = await db.offers.insert_one(data)
    data["_id"] = result.inserted_id
    return normalize_document(data)


@router.get("")
async def list_offers(active_only: bool = True) -> dict:
    filters = {"active": True} if active_only else {}
    items = [normalize_document(item) async for item in db.offers.find(filters).sort("created_at", -1)]
    return {"items": items}
