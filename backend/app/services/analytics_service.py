from datetime import datetime, timedelta

from app.core.database import db
from app.services.helpers import oid


async def shop_revenue_summary(shop_id: str) -> dict:
    now = datetime.utcnow()
    start_of_day = datetime(now.year, now.month, now.day)
    start_of_month = datetime(now.year, now.month, 1)
    start_of_week = start_of_day - timedelta(days=start_of_day.weekday())

    daily = await db.orders.aggregate([
        {"$match": {"shop_id": oid(shop_id), "created_at": {"$gte": start_of_day}, "status": {"$in": ["accepted", "preparing", "ready", "delivered"]}}},
        {"$group": {"_id": None, "revenue": {"$sum": "$total_amount"}, "orders": {"$sum": 1}}},
    ]).to_list(length=1)

    monthly = await db.orders.aggregate([
        {"$match": {"shop_id": oid(shop_id), "created_at": {"$gte": start_of_month}, "status": {"$in": ["accepted", "preparing", "ready", "delivered"]}}},
        {"$group": {"_id": None, "revenue": {"$sum": "$total_amount"}, "orders": {"$sum": 1}}},
    ]).to_list(length=1)

    weekly = await db.orders.aggregate([
        {"$match": {"shop_id": oid(shop_id), "created_at": {"$gte": start_of_week}, "status": {"$in": ["accepted", "preparing", "ready", "delivered"]}}},
        {"$group": {"_id": None, "revenue": {"$sum": "$total_amount"}, "orders": {"$sum": 1}}},
    ]).to_list(length=1)

    top_products = await db.orders.aggregate([
        {"$match": {"shop_id": oid(shop_id)}},
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.product_id", "qty": {"$sum": "$items.quantity"}}},
        {"$sort": {"qty": -1}},
        {"$limit": 5},
    ]).to_list(length=5)

    # Peak hour = hour bucket with the most orders in the last 30 days.
    peak_hour = await db.orders.aggregate([
        {"$match": {"shop_id": oid(shop_id), "created_at": {"$gte": now - timedelta(days=30)}}},
        {"$project": {"hour": {"$hour": "$created_at"}}},
        {"$group": {"_id": "$hour", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 1},
    ]).to_list(length=1)

    retention_rows = await db.orders.aggregate([
        {"$match": {"shop_id": oid(shop_id)}},
        {"$group": {"_id": "$consumer_id", "order_count": {"$sum": 1}}},
        {
            "$group": {
                "_id": None,
                "customers": {"$sum": 1},
                "repeat_customers": {
                    "$sum": {"$cond": [{"$gt": ["$order_count", 1]}, 1, 0]}
                },
            }
        },
    ]).to_list(length=1)

    conversion_rows = await db.orders.aggregate([
        {"$match": {"shop_id": oid(shop_id)}},
        {
            "$group": {
                "_id": None,
                "total": {"$sum": 1},
                "completed": {
                    "$sum": {
                        "$cond": [{"$eq": ["$status", "delivered"]}, 1, 0]
                    }
                },
            }
        },
    ]).to_list(length=1)

    retention_rate = 0.0
    if retention_rows and retention_rows[0].get("customers"):
        retention_rate = round(
            (retention_rows[0].get("repeat_customers", 0) / retention_rows[0].get("customers", 1)) * 100,
            2,
        )

    conversion_rate = 0.0
    if conversion_rows and conversion_rows[0].get("total"):
        conversion_rate = round(
            (conversion_rows[0].get("completed", 0) / conversion_rows[0].get("total", 1)) * 100,
            2,
        )

    return {
        "daily": daily[0] if daily else {"revenue": 0, "orders": 0},
        "weekly": weekly[0] if weekly else {"revenue": 0, "orders": 0},
        "monthly": monthly[0] if monthly else {"revenue": 0, "orders": 0},
        "top_products": [{"product_id": str(row["_id"]), "qty": row["qty"]} for row in top_products],
        "peak_order_hour": peak_hour[0]["_id"] if peak_hour else None,
        "retention_rate": retention_rate,
        "conversion_rate": conversion_rate,
    }


async def platform_summary() -> dict:
    shops = await db.shops.count_documents({})
    approved_shops = await db.shops.count_documents({"approved": True})
    orders = await db.orders.count_documents({})
    revenue = await db.orders.aggregate([
        {"$match": {"status": {"$in": ["accepted", "preparing", "ready", "delivered"]}}},
        {"$group": {"_id": None, "total": {"$sum": "$total_amount"}}},
    ]).to_list(length=1)

    return {
        "shops": shops,
        "approved_shops": approved_shops,
        "orders": orders,
        "revenue": revenue[0]["total"] if revenue else 0,
    }
