from datetime import datetime
from pathlib import Path
from uuid import uuid4

from bson import ObjectId
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.core.database import db
from app.dependencies.auth import require_roles
from app.models.enums import UserRole
from app.schemas.product import ProductCreate, ProductUpdate
from app.services.helpers import normalize_document, oid
from app.utils.pagination import pagination_meta

router = APIRouter(prefix="/products", tags=["products"])
UPLOAD_DIR = Path("uploads/products")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("")
async def create_product(
    payload: ProductCreate,
    user: dict = Depends(require_roles(UserRole.SHOPKEEPER)),
) -> dict:
    shop = await db.shops.find_one({"_id": oid(payload.shop_id)})
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    if str(shop["shopkeeper_id"]) != user["id"]:
        raise HTTPException(status_code=403, detail="Not your shop")

    data = payload.model_dump()
    data.update(
        {
            "shop_id": ObjectId(payload.shop_id),
            "created_at": datetime.utcnow(),
            "order_count": 0,
        }
    )
    result = await db.products.insert_one(data)
    data["_id"] = result.inserted_id
    return normalize_document(data)


@router.get("")
async def list_products(
    shop_id: str | None = None,
    category: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    filters: dict = {}
    if shop_id:
        filters["shop_id"] = oid(shop_id)
    if category:
        filters["category"] = category

    cursor = db.products.find(filters).skip((page - 1) * page_size).limit(page_size)
    items = [normalize_document(item) async for item in cursor]
    total = await db.products.count_documents(filters)
    return {"items": items, "meta": pagination_meta(total, page, page_size)}


@router.patch("/{product_id}")
async def update_product(
    product_id: str,
    payload: ProductUpdate,
    user: dict = Depends(require_roles(UserRole.SHOPKEEPER)),
) -> dict:
    product = await db.products.find_one({"_id": oid(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    shop = await db.shops.find_one({"_id": product["shop_id"]})
    if not shop or str(shop["shopkeeper_id"]) != user["id"]:
        raise HTTPException(status_code=403, detail="Not your product")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if updates:
        await db.products.update_one({"_id": product["_id"]}, {"$set": updates})

    updated = await db.products.find_one({"_id": product["_id"]})
    if not updated:
        raise HTTPException(status_code=404, detail="Product not found after update")
    return normalize_document(updated)


@router.delete("/{product_id}")
async def delete_product(
    product_id: str,
    user: dict = Depends(require_roles(UserRole.SHOPKEEPER)),
) -> dict:
    product = await db.products.find_one({"_id": oid(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    shop = await db.shops.find_one({"_id": product["shop_id"]})
    if not shop or str(shop["shopkeeper_id"]) != user["id"]:
        raise HTTPException(status_code=403, detail="Not your product")

    await db.products.delete_one({"_id": product["_id"]})
    return {"message": "Deleted"}


@router.post("/upload-image")
async def upload_product_image(
    file: UploadFile = File(...),
    user: dict = Depends(require_roles(UserRole.SHOPKEEPER, UserRole.ADMIN)),
) -> dict:
    safe_name = file.filename or "upload.jpg"
    ext = (Path(safe_name).suffix or ".jpg").lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        raise HTTPException(status_code=400, detail="Unsupported image type")

    filename = f"{uuid4().hex}{ext}"
    target = UPLOAD_DIR / filename
    content = await file.read()
    target.write_bytes(content)
    return {"image_url": f"/uploads/products/{filename}"}
