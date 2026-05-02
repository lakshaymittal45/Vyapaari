import hmac
import hashlib

import razorpay
from fastapi import HTTPException, status

from app.core.config import get_settings

settings = get_settings()


def _client() -> razorpay.Client:
    if not (settings.razorpay_key_id and settings.razorpay_key_secret):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Razorpay credentials are not configured",
        )
    return razorpay.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))


def create_upi_order(amount_rupees: float, receipt: str) -> dict:
    amount_paise = int(round(amount_rupees * 100))
    order_data = {
        "amount": amount_paise,
        "currency": "INR",
        "receipt": receipt,
        "payment_capture": 1,
    }
    client = _client()
    order_resource = getattr(client, "order")
    order = order_resource.create(data=order_data)
    return {
        "order_id": order.get("id"),
        "amount": amount_paise,
        "currency": "INR",
        "key_id": settings.razorpay_key_id,
    }


def verify_upi_signature(razorpay_order_id: str, razorpay_payment_id: str, razorpay_signature: str) -> bool:
    if not settings.razorpay_key_secret:
        raise HTTPException(status_code=500, detail="Razorpay secret is not configured")

    message = f"{razorpay_order_id}|{razorpay_payment_id}".encode("utf-8")
    expected = hmac.new(settings.razorpay_key_secret.encode("utf-8"), message, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, razorpay_signature)
