from app.core.database import db
from app.services.helpers import normalize_document, oid


async def frequently_bought_together(user_id: str, limit: int = 5) -> list[dict]:
    pipeline = [
        {"$match": {"consumer_id": oid(user_id)}},
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.product_id", "count": {"$sum": "$items.quantity"}}},
        {"$sort": {"count": -1}},
        {"$limit": limit},
    ]
    rows = await db.orders.aggregate(pipeline).to_list(length=limit)
    product_ids = [oid(row["_id"]) for row in rows if row.get("_id")]
    products = await db.products.find({"_id": {"$in": product_ids}}).to_list(length=limit)
    return [normalize_document(product) for product in products]


async def popular_near_you(limit: int = 8) -> list[dict]:
    pipeline = [
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.product_id", "orders": {"$sum": "$items.quantity"}}},
        {"$sort": {"orders": -1}},
        {"$limit": limit},
    ]
    rows = await db.orders.aggregate(pipeline).to_list(length=limit)
    product_ids = [oid(row["_id"]) for row in rows if row.get("_id")]
    products = await db.products.find({"_id": {"$in": product_ids}}).to_list(length=limit)
    return [normalize_document(product) for product in products]


async def recommended_for_user(user_id: str, limit: int = 8) -> list[dict]:
    user_orders = await db.orders.find({"consumer_id": oid(user_id)}).to_list(length=100)
    shop_ids = {order["shop_id"] for order in user_orders}
    if not shop_ids:
        return await popular_near_you(limit)
    products = await db.products.find({"shop_id": {"$in": list(shop_ids)}, "availability": True}).sort("order_count", -1).to_list(length=limit)
    return [normalize_document(product) for product in products]
