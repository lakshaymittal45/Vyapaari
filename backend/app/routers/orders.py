from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import PlainTextResponse

from app.core.config import get_settings
from app.core.database import db
from app.dependencies.auth import get_current_user, require_roles
from app.models.enums import UserRole
from app.schemas.order import OrderCreate, OrderQuoteRequest, OrderQuoteResponse, OrderStatusUpdate, RazorpayConfigResponse, UPIOrderCreateRequest, UPIOrderCreateResponse
from app.services.helpers import normalize_document, oid
from app.services.order_service import apply_delivery_delay_adjustment, calculate_order_pricing, create_order, update_order_status
from app.services.payment_service import create_upi_order

router = APIRouter(prefix="/orders", tags=["orders"])
settings = get_settings()


@router.post("/payment/upi-order", response_model=UPIOrderCreateResponse)
async def create_upi_payment_order(
    payload: UPIOrderCreateRequest,
    user: dict = Depends(require_roles(UserRole.CONSUMER)),
) -> UPIOrderCreateResponse:
    if not settings.enable_real_upi:
        raise HTTPException(status_code=400, detail="Real UPI payment is disabled. Set ENABLE_REAL_UPI=true")

    _, _, _, _, total_amount, _ = await calculate_order_pricing(payload.model_dump())
    receipt = f"vyapaari_{user['id'][-6:]}_{str(payload.shop_id)[-6:]}"
    order = create_upi_order(total_amount, receipt=receipt)
    return UPIOrderCreateResponse(**order)


@router.get("/payment/razorpay-config", response_model=RazorpayConfigResponse)
async def get_razorpay_config(user: dict = Depends(get_current_user)) -> RazorpayConfigResponse:
    del user
    configured = bool(settings.razorpay_key_id and settings.razorpay_key_secret)
    return RazorpayConfigResponse(
        enabled=settings.enable_real_upi,
        configured=configured,
        key_id=settings.razorpay_key_id if configured else None,
    )


@router.post("/quote", response_model=OrderQuoteResponse)
async def quote_order(
    payload: OrderQuoteRequest,
    user: dict = Depends(require_roles(UserRole.CONSUMER)),
) -> OrderQuoteResponse:
    subtotal, discount_amount, gst_amount, delivery_fee, total_amount, estimated_delivery_minutes = await calculate_order_pricing(
        payload.model_dump()
    )
    return OrderQuoteResponse(
        subtotal=subtotal,
        discount_amount=discount_amount,
        gst_amount=gst_amount,
        delivery_fee=delivery_fee,
        total_amount=total_amount,
        estimated_delivery_minutes=estimated_delivery_minutes,
    )


@router.post("")
async def place_order(
    payload: OrderCreate,
    user: dict = Depends(require_roles(UserRole.CONSUMER)),
) -> dict:
    return await create_order(consumer=user, payload=payload.model_dump())


@router.get("")
async def list_orders(user: dict = Depends(get_current_user)) -> dict:
    if user["role"] == UserRole.CONSUMER.value:
        filters = {"consumer_id": oid(user["id"])}
    elif user["role"] == UserRole.SHOPKEEPER.value:
        shops = await db.shops.find({"shopkeeper_id": oid(user["id"])}).to_list(length=500)
        filters = {"shop_id": {"$in": [shop["_id"] for shop in shops]}}
    else:
        filters = {}

    raw_rows = [item async for item in db.orders.find(filters).sort("created_at", -1)]

    # Backfill product names for legacy orders that were created before item metadata was stored.
    product_ids: set[str] = set()
    for row in raw_rows:
        for item in row.get("items", []):
            product_id = item.get("product_id")
            if product_id:
                product_ids.add(str(product_id))

    product_name_map: dict[str, str] = {}
    if product_ids:
        products = await db.products.find({"_id": {"$in": [oid(pid) for pid in product_ids]}}).to_list(length=1000)
        product_name_map = {str(product["_id"]): str(product.get("name") or "") for product in products}

    for row in raw_rows:
        for item in row.get("items", []):
            product_id = item.get("product_id")
            if product_id and not item.get("product_name"):
                resolved_name = product_name_map.get(str(product_id))
                if resolved_name:
                    item["product_name"] = resolved_name

    consumer_ids: set[str] = set()
    for row in raw_rows:
        consumer_id = row.get("consumer_id")
        if consumer_id:
            consumer_ids.add(str(consumer_id))

    consumer_map: dict[str, dict] = {}
    if consumer_ids:
        consumers = await db.users.find({"_id": {"$in": [oid(cid) for cid in consumer_ids]}}).to_list(length=1000)
        consumer_map = {str(person["_id"]): person for person in consumers}

    for row in raw_rows:
        consumer_id = row.get("consumer_id")
        if not consumer_id:
            continue
        person = consumer_map.get(str(consumer_id), {})
        if not row.get("consumer_name") and person.get("name"):
            row["consumer_name"] = person.get("name")
        if not row.get("consumer_phone") and person.get("phone"):
            row["consumer_phone"] = person.get("phone")

    rows = []
    for row in raw_rows:
        adjusted = await apply_delivery_delay_adjustment(row)

        changed = False
        for item in adjusted.get("items", []):
            product_id = item.get("product_id")
            if product_id and not item.get("product_name"):
                resolved_name = product_name_map.get(str(product_id))
                if resolved_name:
                    item["product_name"] = resolved_name
                    changed = True

        if changed and adjusted.get("_id"):
            await db.orders.update_one(
                {"_id": adjusted["_id"]},
                {"$set": {"items": adjusted.get("items", [])}},
            )

        rows.append(normalize_document(adjusted))
    return {"items": rows}


@router.patch("/{order_id}/status")
async def change_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    user: dict = Depends(require_roles(UserRole.SHOPKEEPER, UserRole.ADMIN)),
) -> dict:
    return await update_order_status(order_id=order_id, status_value=payload.status.value, actor=user)


@router.get("/{order_id}/invoice")
async def get_order_invoice(order_id: str, user: dict = Depends(get_current_user)) -> PlainTextResponse:
    order = await db.orders.find_one({"_id": oid(order_id)})
    if not order:
        return PlainTextResponse("Invoice not found", status_code=404)

    if user["role"] == UserRole.CONSUMER.value and str(order["consumer_id"]) != user["id"]:
        return PlainTextResponse("Forbidden", status_code=403)

    if user["role"] == UserRole.SHOPKEEPER.value:
        shop = await db.shops.find_one({"_id": order["shop_id"]})
        if not shop or str(shop["shopkeeper_id"]) != user["id"]:
            return PlainTextResponse("Forbidden", status_code=403)

    lines = [
        "Vyapaari Invoice",
        f"Order ID: {order_id}",
        f"Status: {order.get('status')}",
        f"Subtotal: Rs. {order.get('subtotal', 0)}",
        f"Discount: Rs. {order.get('discount_amount', 0)}",
        f"GST: Rs. {order.get('gst_amount', 0)}",
        f"Delivery Fee: Rs. {order.get('delivery_fee', 0)}",
        f"Total: Rs. {order.get('total_amount', 0)}",
        f"Payment: {order.get('payment_mode')}",
        f"Payment Status: {order.get('payment_status')}",
        f"Delivery Mode: {order.get('delivery_mode')}",
        f"Estimated Delivery Minutes: {order.get('estimated_delivery_minutes')}",
    ]
    return PlainTextResponse("\n".join(lines), media_type="text/plain")
