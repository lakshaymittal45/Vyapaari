from fastapi import APIRouter, Depends

from app.core.database import db
from app.dependencies.auth import require_roles
from app.models.enums import UserRole
from app.services.analytics_service import platform_summary, shop_revenue_summary
from app.services.helpers import oid

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/shop")
async def my_shop_analytics(user: dict = Depends(require_roles(UserRole.SHOPKEEPER))) -> dict:
    shop = await db.shops.find_one({"shopkeeper_id": oid(user["id"])})
    if not shop:
        return {"daily": {"revenue": 0, "orders": 0}, "monthly": {"revenue": 0, "orders": 0}}
    return await shop_revenue_summary(str(shop["_id"]))


@router.get("/platform")
async def admin_platform_analytics(user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    return await platform_summary()
