from app.core.database import db
from bson import ObjectId


async def apply_best_offer(shop_id: str, product_ids: list[str], subtotal: float, items: list[dict]) -> float:
    offers = await db.offers.find({"active": True}).to_list(length=200)
    best_discount = 0.0
    item_qty_map = {item["product_id"]: item["quantity"] for item in items}

    for offer in offers:
        if subtotal < offer.get("min_order_amount", 0):
            continue
        scope = offer.get("scope")
        if scope == "platform":
            pass
        elif scope == "shop" and str(offer.get("shop_id")) != shop_id:
            continue
        elif scope == "product" and str(offer.get("product_id")) not in product_ids:
            continue

        offer_type = offer.get("offer_type")
        value = offer.get("value", 0)
        if offer_type == "flat":
            discount = value
        elif offer_type == "percentage":
            discount = subtotal * value / 100
        elif offer_type == "bogo":
            product_id = str(offer.get("product_id"))
            qty = item_qty_map.get(product_id, 0)
            buy_qty = max(offer.get("buy_qty", 1), 1)
            get_qty = max(offer.get("get_qty", 1), 1)
            free_units = (qty // (buy_qty + get_qty)) * get_qty
            if free_units <= 0:
                discount = 0
            else:
                product = await db.products.find_one({"_id": ObjectId(product_id)})
                discount = free_units * (product.get("price", 0) if product else 0)
        else:
            continue
        best_discount = max(best_discount, discount)

    return round(min(best_discount, subtotal), 2)
