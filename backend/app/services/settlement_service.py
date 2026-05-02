from datetime import datetime

from app.core.config import get_settings
from app.core.database import db

settings = get_settings()


async def create_settlement_record(order: dict) -> None:
    gross = float(order.get("total_amount", 0))
    delivery_fee = float(order.get("delivery_fee", 0))

    commission = round((gross * settings.platform_commission_percent) / 100, 2)
    shopkeeper_payout = round(gross - commission, 2)

    delivery_payout = 0.0
    if order.get("delivery_mode") == "delivery" and order.get("delivery_partner_id"):
        delivery_payout = round((delivery_fee * settings.delivery_incentive_percent) / 100, 2)
        shopkeeper_payout = round(max(shopkeeper_payout - delivery_payout, 0), 2)

    record = {
        "order_id": order["_id"],
        "shop_id": order.get("shop_id"),
        "consumer_id": order.get("consumer_id"),
        "delivery_partner_id": order.get("delivery_partner_id"),
        "gross_amount": gross,
        "commission_amount": commission,
        "shopkeeper_payout": shopkeeper_payout,
        "delivery_payout": delivery_payout,
        "status": "calculated",
        "created_at": datetime.utcnow(),
    }

    await db.settlements.insert_one(record)
