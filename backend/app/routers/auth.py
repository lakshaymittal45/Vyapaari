from datetime import datetime

from fastapi import APIRouter, HTTPException

from app.core.database import db
from app.core.security import create_access_token
from app.models.enums import UserRole
from app.schemas.auth import OTPRequest, OTPVerifyRequest, TokenResponse
from app.services.helpers import normalize_document
from app.services.otp_service import send_otp as send_otp_service, verify_otp as verify_otp_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/send-otp")
async def send_otp(payload: OTPRequest) -> dict:
    return await send_otp_service(payload.phone)


@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(payload: OTPVerifyRequest) -> TokenResponse:
    await verify_otp_service(payload.phone, payload.otp)

    user = await db.users.find_one({"phone": payload.phone, "role": payload.role.value})
    if not user:
        user_data = {
            "phone": payload.phone,
            "name": payload.name or f"{payload.role.value.title()} User",
            "role": payload.role.value,
            "loyalty_points": 0,
            "created_at": datetime.utcnow(),
        }
        result = await db.users.insert_one(user_data)
        user_data["_id"] = result.inserted_id
        user = user_data

    token = create_access_token(subject=str(user["_id"]), role=user["role"])
    return TokenResponse(access_token=token, user=normalize_document(user))


@router.post("/seed-admin")
async def seed_admin() -> dict:
    phone = "9999999999"
    admin = await db.users.find_one({"phone": phone, "role": UserRole.ADMIN.value})
    if admin:
        return {"message": "Admin already exists", "admin_id": str(admin["_id"])}

    payload = {
        "phone": phone,
        "name": "Platform Admin",
        "role": UserRole.ADMIN.value,
        "loyalty_points": 0,
        "created_at": datetime.utcnow(),
    }
    result = await db.users.insert_one(payload)
    return {"message": "Admin created", "admin_id": str(result.inserted_id)}
