import random

from fastapi import HTTPException, status
from twilio.base.exceptions import TwilioRestException
from twilio.rest import Client

from app.core.config import get_settings

settings = get_settings()
_mock_otp_store: dict[str, str] = {}


def _to_e164(phone: str) -> str:
    digits = "".join(ch for ch in phone if ch.isdigit())
    if phone.startswith("+"):
        return phone
    if len(digits) == 10:
        return f"+91{digits}"
    return f"+{digits}"


async def send_otp(phone: str) -> dict:
    if settings.mock_otp:
        otp = f"{random.randint(1000, 9999)}"
        _mock_otp_store[phone] = otp
        return {"message": "OTP sent (mock)", "otp": otp}

    if not (settings.twilio_account_sid and settings.twilio_auth_token and settings.twilio_verify_service_sid):
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Twilio is not configured")

    client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
    try:
        verification = client.verify.v2.services(settings.twilio_verify_service_sid).verifications.create(
            to=_to_e164(phone), channel="sms"
        )
        return {"message": f"OTP sent via SMS ({verification.status})"}
    except TwilioRestException as exc:
        raise HTTPException(status_code=400, detail=f"OTP send failed: {exc.msg}")


async def verify_otp(phone: str, otp: str) -> None:
    if settings.mock_otp:
        expected = _mock_otp_store.get(phone)
        if not expected or expected != otp:
            raise HTTPException(status_code=400, detail="Invalid OTP")
        return

    if not (settings.twilio_account_sid and settings.twilio_auth_token and settings.twilio_verify_service_sid):
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Twilio is not configured")

    client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
    try:
        check = client.verify.v2.services(settings.twilio_verify_service_sid).verification_checks.create(
            to=_to_e164(phone), code=otp
        )
    except TwilioRestException as exc:
        raise HTTPException(status_code=400, detail=f"OTP verify failed: {exc.msg}")

    if check.status != "approved":
        raise HTTPException(status_code=400, detail="Invalid OTP")
