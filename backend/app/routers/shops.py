from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app.core.database import db
from app.dependencies.auth import get_current_user, require_roles
from app.models.enums import UserRole
from app.schemas.shop import ShopCreate, ShopUpdate
from app.services.delivery_service import haversine_km
from app.services.helpers import normalize_document, oid
from app.utils.pagination import pagination_meta

router = APIRouter(prefix="/shops", tags=["shops"])


@router.get("/me")
async def my_shops(user: dict = Depends(require_roles(UserRole.SHOPKEEPER))) -> dict:
    rows = [
        normalize_document(item)
        async for item in db.shops.find({"shopkeeper_id": oid(user["id"])}).sort("created_at", -1)
    ]
    return {"items": rows}


@router.post("")
async def create_shop(
    payload: ShopCreate,
    user: dict = Depends(require_roles(UserRole.SHOPKEEPER)),
) -> dict:
    data = payload.model_dump()
    data.update(
        {
            "shopkeeper_id": ObjectId(user["id"]),
            "approved": False,
            "featured": False,
            "sponsored_rank": 0,
            "created_at": datetime.utcnow(),
        }
    )
    result = await db.shops.insert_one(data)
    data["_id"] = result.inserted_id
    return normalize_document(data)


@router.get("")
async def list_shops(
    category: str | None = None,
    approved_only: bool = True,
    max_distance_km: float | None = None,
    user_latitude: float | None = None,
    user_longitude: float | None = None,
    radius_km: float = 10,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    filters: dict = {}
    if approved_only:
        filters["approved"] = True
    if category:
        filters["category"] = category
    if max_distance_km is not None:
        filters["distance_km"] = {"$lte": max_distance_km}

    all_items = [item async for item in db.shops.find(filters)]

    if user_latitude is not None and user_longitude is not None:
        enriched = []
        for item in all_items:
            lat = item.get("latitude")
            lon = item.get("longitude")
            if lat is None or lon is None:
                continue
            distance = haversine_km(float(user_latitude), float(user_longitude), float(lat), float(lon))
            if distance <= radius_km:
                item["distance_km"] = round(distance, 2)
                enriched.append(item)
        all_items = sorted(
            enriched,
            key=lambda s: (
                -int(bool(s.get("featured"))),
                -int(s.get("sponsored_rank", 0)),
                float(s.get("distance_km", 9999)),
            ),
        )
    else:
        all_items = sorted(
            all_items,
            key=lambda s: (
                -int(bool(s.get("featured"))),
                -int(s.get("sponsored_rank", 0)),
                -int(s.get("created_at", 0).timestamp() if s.get("created_at") else 0),
            ),
        )

    total = len(all_items)
    start = (page - 1) * page_size
    end = start + page_size
    items = [normalize_document(item) for item in all_items[start:end]]
    return {"items": items, "meta": pagination_meta(total, page, page_size)}


@router.get("/{shop_id}")
async def get_shop(shop_id: str) -> dict:
    shop = await db.shops.find_one({"_id": oid(shop_id)})
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    return normalize_document(shop)


@router.patch("/{shop_id}")
async def update_shop(
    shop_id: str,
    payload: ShopUpdate,
    user: dict = Depends(require_roles(UserRole.SHOPKEEPER, UserRole.ADMIN)),
) -> dict:
    shop = await db.shops.find_one({"_id": oid(shop_id)})
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")

    if user["role"] == UserRole.SHOPKEEPER.value and str(shop["shopkeeper_id"]) != user["id"]:
        raise HTTPException(status_code=403, detail="Not your shop")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if updates:
        await db.shops.update_one({"_id": shop["_id"]}, {"$set": updates})

    updated = await db.shops.find_one({"_id": shop["_id"]})
    if not updated:
        raise HTTPException(status_code=404, detail="Shop not found after update")
    return normalize_document(updated)
