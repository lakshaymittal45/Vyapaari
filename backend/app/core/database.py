from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import get_settings

settings = get_settings()
client = AsyncIOMotorClient(settings.mongodb_uri)
db = client[settings.mongodb_db]


async def init_indexes() -> None:
    await db.products.create_index([("name", "text"), ("description", "text")])
    await db.products.create_index("shop_id")
    await db.products.create_index("category")
    await db.products.create_index("availability")
    await db.shops.create_index([("name", "text"), ("category", "text")])
    await db.shops.create_index("approved")
    await db.orders.create_index("consumer_id")
    await db.orders.create_index("shop_id")
    await db.orders.create_index("status")
    await db.notifications.create_index("user_id")
    await db.settlements.create_index("order_id", unique=True)
    await db.settlements.create_index("shop_id")
