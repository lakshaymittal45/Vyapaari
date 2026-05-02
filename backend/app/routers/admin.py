from fastapi import APIRouter, Depends, HTTPException

from app.core.database import db
from app.dependencies.auth import require_roles
from app.models.enums import UserRole
from app.services.helpers import normalize_document, oid

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/shops")
async def admin_list_shops(user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    rows = [normalize_document(shop) async for shop in db.shops.find({}).sort("created_at", -1)]
    return {"items": rows}


@router.patch("/shops/{shop_id}/approval")
async def approve_shop(shop_id: str, approved: bool, user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    result = await db.shops.update_one({"_id": oid(shop_id)}, {"$set": {"approved": approved}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Shop not found")
    shop = await db.shops.find_one({"_id": oid(shop_id)})
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    return normalize_document(shop)


@router.get("/performance")
async def shop_performance(user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    pipeline = [
        {
            "$lookup": {
                "from": "orders",
                "localField": "_id",
                "foreignField": "shop_id",
                "as": "orders",
            }
        },
        {
            "$project": {
                "name": 1,
                "approved": 1,
                "order_count": {"$size": "$orders"},
                "revenue": {"$sum": "$orders.total_amount"},
            }
        },
    ]
    rows = await db.shops.aggregate(pipeline).to_list(length=500)
    for row in rows:
        row["id"] = str(row.pop("_id"))
    return {"items": rows}


@router.patch("/shops/{shop_id}/featured")
async def set_shop_featured(
    shop_id: str,
    featured: bool,
    sponsored_rank: int = 0,
    user: dict = Depends(require_roles(UserRole.ADMIN)),
) -> dict:
    result = await db.shops.update_one(
        {"_id": oid(shop_id)},
        {"$set": {"featured": featured, "sponsored_rank": sponsored_rank}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Shop not found")
    shop = await db.shops.find_one({"_id": oid(shop_id)})
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    return normalize_document(shop)


@router.get("/settlements")
async def admin_settlements(user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    rows = [normalize_document(item) async for item in db.settlements.find({}).sort("created_at", -1)]
    return {"items": rows}


@router.get("/shops/{shop_id}/details")
async def admin_shop_details(shop_id: str, user: dict = Depends(require_roles(UserRole.ADMIN))) -> dict:
    shop = await db.shops.find_one({"_id": oid(shop_id)})
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")

    products = [
        normalize_document(item)
        async for item in db.products.find({"shop_id": shop["_id"]}).sort("created_at", -1)
    ]

    orders = [
        normalize_document(item)
        async for item in db.orders.find({"shop_id": shop["_id"]}).sort("created_at", -1)
    ]

    success_statuses = {"accepted", "preparing", "ready", "delivered"}
    gross_sales = float(sum(float(order.get("total_amount", 0) or 0) for order in orders if order.get("status") in success_statuses))
    delivered_sales = float(sum(float(order.get("total_amount", 0) or 0) for order in orders if order.get("status") == "delivered"))

    status_breakdown: dict[str, int] = {
        "placed": 0,
        "accepted": 0,
        "preparing": 0,
        "ready": 0,
        "delivered": 0,
        "rejected": 0,
    }
    for order in orders:
        status = str(order.get("status") or "")
        if status in status_breakdown:
            status_breakdown[status] += 1

    catalog_summary = {
        "count": len(products),
        "in_stock": sum(1 for p in products if int(p.get("stock", 0) or 0) > 0),
        "out_of_stock": sum(1 for p in products if int(p.get("stock", 0) or 0) <= 0),
        "low_stock": sum(1 for p in products if 0 < int(p.get("stock", 0) or 0) <= 5),
    }

    recent_orders = []
    for order in orders[:20]:
        items = order.get("items") or []
        total_items = sum(int(i.get("quantity", 0) or 0) for i in items)
        recent_orders.append(
            {
                "id": order.get("id"),
                "status": order.get("status"),
                "total_amount": order.get("total_amount", 0),
                "payment_status": order.get("payment_status"),
                "payment_mode": order.get("payment_mode"),
                "created_at": order.get("created_at"),
                "consumer_id": order.get("consumer_id"),
                "items_count": total_items,
            }
        )

    return {
        "shop": normalize_document(shop),
        "sales_summary": {
            "total_orders": len(orders),
            "gross_sales": round(gross_sales, 2),
            "delivered_sales": round(delivered_sales, 2),
            "status_breakdown": status_breakdown,
        },
        "catalog_summary": catalog_summary,
        "products": products,
        "recent_orders": recent_orders,
    }
