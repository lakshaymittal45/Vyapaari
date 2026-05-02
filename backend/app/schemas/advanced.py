from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class OfferCreate(BaseModel):
    title: str
    offer_type: str
    value: float = Field(default=0, ge=0)
    scope: str
    shop_id: str | None = None
    product_id: str | None = None
    min_order_amount: float = 0.0
    active: bool = True
    buy_qty: int = Field(default=0, ge=0)
    get_qty: int = Field(default=0, ge=0)


class ReviewCreate(BaseModel):
    shop_id: str
    rating: int = Field(ge=1, le=5)
    comment: str | None = None


class SubscriptionPlanCreate(BaseModel):
    name: str
    monthly_fee: float = Field(gt=0)
    commission_percent: float = Field(ge=0, le=100)
    featured_slots: int = 0


class NotificationOut(BaseModel):
    id: str
    user_id: str
    title: str
    body: str
    read: bool
    created_at: datetime


class HelpDeskHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=1000)


class HelpDeskRequest(BaseModel):
    message: str = Field(min_length=2, max_length=1000)
    history: list[HelpDeskHistoryMessage] = Field(default_factory=list)


class HelpDeskResponse(BaseModel):
    answer: str
    sources: list[str] = Field(default_factory=list)
    suggested_questions: list[str] = Field(default_factory=list)
    confidence: float = Field(ge=0, le=1)
    escalate_to_human: bool = False
