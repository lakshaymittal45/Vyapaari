from app.core.database import db
from app.services.helpers import normalize_document


async def search_products(
    query: str | None,
    category: str | None,
    min_price: float | None,
    max_price: float | None,
    availability: bool | None,
    max_distance_km: float | None,
    page: int,
    page_size: int,
) -> tuple[list[dict], int]:
    filters: dict = {}
    if query:
        filters["$text"] = {"$search": query}
    if category:
        filters["category"] = category
    if min_price is not None or max_price is not None:
        filters["price"] = {}
        if min_price is not None:
            filters["price"]["$gte"] = min_price
        if max_price is not None:
            filters["price"]["$lte"] = max_price
    if availability is not None:
        filters["availability"] = availability

    if max_distance_km is not None:
        nearby_shops = await db.shops.find({"distance_km": {"$lte": max_distance_km}}).to_list(length=500)
        shop_ids = [shop["_id"] for shop in nearby_shops]
        filters["shop_id"] = {"$in": shop_ids}

    cursor = db.products.find(filters).skip((page - 1) * page_size).limit(page_size)
    items = [normalize_document(item) async for item in cursor]
    total = await db.products.count_documents(filters)
    return items, total
