from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends

from app.core.database import db
from app.dependencies.auth import require_roles
from app.models.enums import UserRole
from app.schemas.advanced import SubscriptionPlanCreate
from app.services.helpers import normalize_document, oid

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


@router.post("/plans")
async def create_plan(payload: SubscriptionPlanCreate, user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    data = payload.model_dump()
    data["created_at"] = datetime.utcnow()
    result = await db.subscription_plans.insert_one(data)
    data["_id"] = result.inserted_id
    return normalize_document(data)


@router.get("/plans")
async def list_plans() -> dict:
    items = [normalize_document(item) async for item in db.subscription_plans.find({})]
    return {"items": items}


@router.post("/assign")
async def assign_plan(shop_id: str, plan_id: str, user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    payload = {
        "shop_id": oid(shop_id),
        "plan_id": oid(plan_id),
        "assigned_at": datetime.utcnow(),
    }
    result = await db.shop_subscriptions.insert_one(payload)
    payload["_id"] = result.inserted_id
    return normalize_document(payload)


@router.get("/commissions")
async def commission_report(user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    pipeline = [
        {
            "$lookup": {
                "from": "shop_subscriptions",
                "localField": "shop_id",
                "foreignField": "shop_id",
                "as": "subscription",
            }
        },
        {"$unwind": {"path": "$subscription", "preserveNullAndEmptyArrays": True}},
        {
            "$lookup": {
                "from": "subscription_plans",
                "localField": "subscription.plan_id",
                "foreignField": "_id",
                "as": "plan",
            }
        },
        {"$unwind": {"path": "$plan", "preserveNullAndEmptyArrays": True}},
        {
            "$project": {
                "shop_id": 1,
                "order_total": "$total_amount",
                "commission_percent": {"$ifNull": ["$plan.commission_percent", 5]},
            }
        },
        {
            "$project": {
                "shop_id": 1,
                "commission_amount": {
                    "$multiply": ["$order_total", {"$divide": ["$commission_percent", 100]}]
                },
            }
        },
        {
            "$group": {
                "_id": "$shop_id",
                "commission": {"$sum": "$commission_amount"},
            }
        },
    ]
    rows = await db.orders.aggregate(pipeline).to_list(length=200)
    return {"items": [{"shop_id": str(row["_id"]), "commission": round(row["commission"], 2)} for row in rows]}
