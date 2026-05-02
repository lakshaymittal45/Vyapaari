from datetime import datetime

from pydantic import BaseModel

from app.models.enums import UserRole


class UserBase(BaseModel):
    phone: str
    name: str
    role: UserRole


class UserCreate(UserBase):
    pass


class UserOut(UserBase):
    id: str
    created_at: datetime


class UserUpdate(BaseModel):
    name: str | None = None
