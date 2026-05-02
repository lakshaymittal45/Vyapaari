from datetime import datetime

from pydantic import BaseModel, Field


class ProductCreate(BaseModel):
    shop_id: str
    name: str
    description: str | None = None
    category: str
    price: float = Field(gt=0)
    availability: bool = True
    stock: int = Field(default=0, ge=0)
    image_url: str | None = None
    offer_tags: list[str] = []


class ProductUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    category: str | None = None
    price: float | None = Field(default=None, gt=0)
    availability: bool | None = None
    stock: int | None = Field(default=None, ge=0)
    image_url: str | None = None
    offer_tags: list[str] | None = None


class ProductOut(BaseModel):
    id: str
    shop_id: str
    name: str
    description: str | None
    category: str
    price: float
    availability: bool
    stock: int
    image_url: str | None
    offer_tags: list[str]
    order_count: int = 0
    created_at: datetime
