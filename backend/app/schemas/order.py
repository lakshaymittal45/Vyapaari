from datetime import datetime

from pydantic import BaseModel, Field

from app.models.enums import OrderStatus


class OrderItem(BaseModel):
    product_id: str
    quantity: int = Field(gt=0)
    unit_price: float = Field(gt=0)


class OrderCreate(BaseModel):
    shop_id: str
    items: list[OrderItem]
    payment_mode: str
    delivery_mode: str
    payment_meta: dict | None = None
    preferred_upi_app: str | None = None
    upi_id: str | None = None
    delivery_address: str | None = None
    user_latitude: float | None = None
    user_longitude: float | None = None


class OrderQuoteRequest(BaseModel):
    shop_id: str
    items: list[OrderItem]
    delivery_mode: str = "delivery"
    delivery_address: str | None = None
    user_latitude: float | None = None
    user_longitude: float | None = None


class OrderQuoteResponse(BaseModel):
    subtotal: float
    discount_amount: float
    gst_amount: float
    delivery_fee: float
    total_amount: float
    estimated_delivery_minutes: int | None = None


class UPIOrderCreateRequest(BaseModel):
    shop_id: str
    items: list[OrderItem]
    delivery_mode: str = "delivery"
    delivery_address: str | None = None
    user_latitude: float | None = None
    user_longitude: float | None = None


class UPIOrderCreateResponse(BaseModel):
    order_id: str
    amount: int
    currency: str
    key_id: str


class RazorpayConfigResponse(BaseModel):
    enabled: bool
    configured: bool
    key_id: str | None = None


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderOut(BaseModel):
    id: str
    consumer_id: str
    shop_id: str
    items: list[OrderItem]
    subtotal: float
    discount_amount: float = 0.0
    gst_amount: float = 0.0
    delivery_fee: float = 0.0
    total_amount: float
    payment_mode: str
    payment_status: str | None = None
    consumer_name: str | None = None
    consumer_phone: str | None = None
    delivery_address: str | None = None
    delivery_mode: str
    status: OrderStatus
    estimated_delivery_minutes: int | None = None
    estimated_delivery_at: datetime | None = None
    delayed: bool = False
    delay_reason: str | None = None
    created_at: datetime
    updated_at: datetime
