from pydantic import BaseModel, Field

from app.models.enums import UserRole


class OTPRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=15)


class OTPVerifyRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=15)
    otp: str = Field(min_length=4, max_length=6)
    role: UserRole = UserRole.CONSUMER
    name: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict
