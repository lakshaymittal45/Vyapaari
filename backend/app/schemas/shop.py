from datetime import datetime

from pydantic import BaseModel, Field


class ShopCreate(BaseModel):
    name: str
    description: str | None = None
    category: str
    address: str
    distance_km: float = Field(default=1.0, ge=0)
    delivery_available: bool = True
    base_delivery_minutes: int = Field(default=30, ge=10, le=120)
    latitude: float | None = None
    longitude: float | None = None


class ShopUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    category: str | None = None
    address: str | None = None
    distance_km: float | None = Field(default=None, ge=0)
    delivery_available: bool | None = None
    base_delivery_minutes: int | None = Field(default=None, ge=10, le=120)
    latitude: float | None = None
    longitude: float | None = None
    featured: bool | None = None
    sponsored_rank: int | None = None


class ShopOut(BaseModel):
    id: str
    shopkeeper_id: str
    name: str
    description: str | None
    category: str
    address: str
    approved: bool
    distance_km: float
    delivery_available: bool
    avg_rating: float = 0.0
    featured: bool = False
    sponsored_rank: int = 0
    latitude: float | None = None
    longitude: float | None = None
    created_at: datetime
