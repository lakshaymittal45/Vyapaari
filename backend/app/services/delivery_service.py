from math import asin, cos, radians, sin, sqrt

from app.core.config import get_settings
from app.core.database import db

settings = get_settings()


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371
    d_lat = radians(lat2 - lat1)
    d_lon = radians(lon2 - lon1)
    a = sin(d_lat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(d_lon / 2) ** 2
    c = 2 * asin(sqrt(a))
    return r * c


async def estimate_delivery(shop: dict, user_latitude: float | None, user_longitude: float | None) -> tuple[float, int]:
    active_orders = await db.orders.count_documents(
        {
            "shop_id": shop["_id"],
            "status": {"$in": ["placed", "accepted", "preparing"]},
            "delivery_mode": "delivery",
        }
    )

    surge = (active_orders // 5) * settings.crowd_surge_step
    fee = settings.base_delivery_fee + surge

    base_minutes = int(shop.get("base_delivery_minutes", 30))
    eta = base_minutes + int(active_orders * 2)

    if user_latitude is not None and user_longitude is not None and shop.get("latitude") is not None and shop.get("longitude") is not None:
        distance = haversine_km(float(user_latitude), float(user_longitude), float(shop["latitude"]), float(shop["longitude"]))
        if distance <= 5:
            eta = min(eta, 45)
        else:
            eta = max(eta, 45)

    return round(fee, 2), eta
