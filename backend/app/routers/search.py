from fastapi import APIRouter

from app.services.search_service import search_products
from app.utils.pagination import pagination_meta

router = APIRouter(prefix="/search", tags=["search"])


@router.get("/products")
async def search_products_endpoint(
    query: str | None = None,
    category: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    availability: bool | None = None,
    max_distance_km: float | None = None,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    items, total = await search_products(
        query=query,
        category=category,
        min_price=min_price,
        max_price=max_price,
        availability=availability,
        max_distance_km=max_distance_km,
        page=page,
        page_size=page_size,
    )
    return {
        "items": items,
        "meta": pagination_meta(total, page, page_size),
        "applied_filters": {
            "max_distance_km": max_distance_km,
            "category": category,
            "availability": availability,
        },
    }
