from datetime import datetime, timedelta

from fastapi import HTTPException, status

from app.core.config import get_settings
from app.core.database import db
from app.models.enums import OrderStatus
from app.services.delivery_service import estimate_delivery
from app.services.discount_service import apply_best_offer
from app.services.helpers import normalize_document, oid
from app.services.notification_service import create_notification
from app.services.payment_service import verify_upi_signature
from app.services.settlement_service import create_settlement_record
from app.websocket.manager import ws_manager

settings = get_settings()
UPI_MODES = {"upi", "gpay", "phonepe", "paytm", "bhim"}


async def calculate_order_pricing(payload: dict) -> tuple[float, float, float, float, float, int | None]:
    product_ids = [item["product_id"] for item in payload["items"]]
    products = await db.products.find({"_id": {"$in": [oid(pid) for pid in product_ids]}}).to_list(length=200)
    if not products:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No valid products")

    product_map = {str(product["_id"]): product for product in products}
    subtotal = 0.0
    for item in payload["items"]:
        product = product_map.get(item["product_id"])
        if not product or not product.get("availability", True):
            raise HTTPException(status_code=400, detail=f"Product unavailable: {item['product_id']}")
        subtotal += item["quantity"] * item["unit_price"]

    discount_amount = await apply_best_offer(
        shop_id=payload["shop_id"],
        product_ids=product_ids,
        subtotal=subtotal,
        items=payload["items"],
    )
    subtotal = round(subtotal, 2)
    taxable_amount = max(subtotal - discount_amount, 0)
    gst_amount = round((taxable_amount * settings.gst_percent) / 100, 2)

    shop = await db.shops.find_one({"_id": oid(payload["shop_id"])})
    delivery_fee = 0.0
    estimated_delivery_minutes = None
    if payload.get("delivery_mode") == "delivery" and shop:
        delivery_fee, estimated_delivery_minutes = await estimate_delivery(
            shop,
            payload.get("user_latitude"),
            payload.get("user_longitude"),
        )

    total_amount = round(taxable_amount + gst_amount + delivery_fee, 2)
    return subtotal, discount_amount, gst_amount, delivery_fee, total_amount, estimated_delivery_minutes


async def create_order(consumer: dict, payload: dict) -> dict:
    subtotal, discount_amount, gst_amount, delivery_fee, total_amount, estimated_delivery_minutes = await calculate_order_pricing(payload)

    shop_id = payload["shop_id"]
    product_ids = [item["product_id"] for item in payload["items"]]
    products = await db.products.find({"_id": {"$in": [oid(pid) for pid in product_ids]}}).to_list(length=200)
    product_map = {str(product["_id"]): product for product in products}

    enriched_items = []
    for item in payload["items"]:
      product = product_map.get(item["product_id"], {})
      enriched_items.append(
          {
              "product_id": item["product_id"],
              "quantity": item["quantity"],
              "unit_price": item["unit_price"],
              "product_name": product.get("name"),
              "product_image_url": product.get("image_url"),
          }
      )

    payment_meta = payload.get("payment_meta") or {}
    payment_status = "pending"
    if payload.get("payment_mode") in UPI_MODES and settings.enable_real_upi:
        rz_order_id = payment_meta.get("razorpay_order_id")
        rz_payment_id = payment_meta.get("razorpay_payment_id")
        rz_signature = payment_meta.get("razorpay_signature")
        if not (rz_order_id and rz_payment_id and rz_signature):
            raise HTTPException(status_code=400, detail="Missing Razorpay payment fields")
        if not verify_upi_signature(rz_order_id, rz_payment_id, rz_signature):
            raise HTTPException(status_code=400, detail="Invalid payment signature")
        payment_status = "paid"
    elif payload.get("payment_mode") in UPI_MODES:
        payment_status = "mock_paid"

    document = {
        "consumer_id": oid(consumer["id"]),
        "consumer_name": consumer.get("name"),
        "consumer_phone": consumer.get("phone"),
        "shop_id": oid(shop_id),
        "items": enriched_items,
        "subtotal": subtotal,
        "discount_amount": discount_amount,
        "gst_amount": gst_amount,
        "delivery_fee": delivery_fee,
        "total_amount": total_amount,
        "payment_mode": payload["payment_mode"],
        "payment_status": payment_status,
        "payment_meta": payment_meta,
        "preferred_upi_app": payload.get("preferred_upi_app"),
        "upi_id": payload.get("upi_id"),
        "delivery_address": payload.get("delivery_address"),
        "delivery_mode": payload["delivery_mode"],
        "status": OrderStatus.PLACED.value,
        "estimated_delivery_minutes": estimated_delivery_minutes,
        "estimated_delivery_at": (
            datetime.utcnow() + timedelta(minutes=estimated_delivery_minutes)
            if estimated_delivery_minutes
            else None
        ),
        "delayed": False,
        "delay_reason": None,
        "delivery_partner_id": payload.get("delivery_partner_id"),
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

    result = await db.orders.insert_one(document)
    document["_id"] = result.inserted_id
    normalized = normalize_document(document)

    shop = await db.shops.find_one({"_id": oid(shop_id)})
    if shop:
        await create_notification(
            user_id=str(shop["shopkeeper_id"]),
            role="shopkeeper",
            title="New order received",
            body=f"Order {normalized['id']} placed",
        )
        await ws_manager.broadcast_user(
            role="shopkeeper",
            user_id=str(shop["shopkeeper_id"]),
            event="order:new",
            data=normalized,
        )

    await ws_manager.broadcast_role(role="admin", event="platform:activity", data={"type": "order_placed", "order": normalized})

    return normalized


async def update_order_status(order_id: str, status_value: str, actor: dict) -> dict:
    order = await db.orders.find_one({"_id": oid(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if actor["role"] == "shopkeeper":
        shop = await db.shops.find_one({"_id": order["shop_id"]})
        if not shop or str(shop["shopkeeper_id"]) != actor["id"]:
            raise HTTPException(status_code=403, detail="Not your order")

    await db.orders.update_one(
        {"_id": order["_id"]},
        {"$set": {"status": status_value, "updated_at": datetime.utcnow()}},
    )

    updated = await db.orders.find_one({"_id": order["_id"]})
    if not updated:
        raise HTTPException(status_code=404, detail="Order not found after update")
    normalized = normalize_document(updated)

    consumer_id = str(updated["consumer_id"])
    await create_notification(
        user_id=consumer_id,
        role="consumer",
        title="Order status updated",
        body=f"Order {order_id} is now {status_value}",
    )
    await ws_manager.broadcast_user(
        role="consumer",
        user_id=consumer_id,
        event="order:status",
        data={"order_id": order_id, "status": status_value, "order": normalized},
    )

    if status_value == OrderStatus.DELIVERED.value:
        reward_points = int(updated.get("total_amount", 0) // 10)
        await db.users.update_one(
            {"_id": updated["consumer_id"]},
            {"$inc": {"loyalty_points": reward_points}},
        )
        await create_notification(
            user_id=consumer_id,
            role="consumer",
            title="Loyalty points earned",
            body=f"You earned {reward_points} points on this order.",
        )
        await create_settlement_record(updated)

    await ws_manager.broadcast_role(role="admin", event="platform:activity", data={"type": "order_status", "order": normalized})
    return normalized


async def apply_delivery_delay_adjustment(order: dict) -> dict:
    if order.get("delivery_mode") != "delivery":
        return order
    if order.get("status") in {OrderStatus.DELIVERED.value, OrderStatus.REJECTED.value}:
        return order

    estimated = order.get("estimated_delivery_minutes")
    created_at = order.get("created_at")
    if not estimated or not created_at:
        return order

    elapsed_minutes = int((datetime.utcnow() - created_at).total_seconds() // 60)
    if elapsed_minutes <= estimated:
        return order

    new_eta = elapsed_minutes + 10
    await db.orders.update_one(
        {"_id": order["_id"]},
        {
            "$set": {
                "estimated_delivery_minutes": new_eta,
                "delayed": True,
                "delay_reason": "High demand in your area",
                "updated_at": datetime.utcnow(),
            }
        },
    )
    updated = await db.orders.find_one({"_id": order["_id"]})
    return updated or order
