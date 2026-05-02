from datetime import datetime

from fastapi import APIRouter, Depends

from app.core.database import db
from app.dependencies.auth import get_current_user
from app.schemas.advanced import HelpDeskRequest, HelpDeskResponse
from app.services.ai_helpdesk_service import generate_helpdesk_reply

router = APIRouter(prefix="/helpdesk", tags=["helpdesk"])


@router.post("/chat", response_model=HelpDeskResponse)
async def helpdesk_chat(payload: HelpDeskRequest, user: dict = Depends(get_current_user)) -> dict:
    response = await generate_helpdesk_reply(
        user=user,
        message=payload.message,
        history=[item.model_dump() for item in payload.history],
    )

    await db.helpdesk_chats.insert_one(
        {
            "user_id": user["id"],
            "message": payload.message,
            "answer": response["answer"],
            "sources": response["sources"],
            "confidence": response["confidence"],
            "created_at": datetime.utcnow(),
        }
    )
    return response


@router.get("/suggestions")
async def list_helpdesk_suggestions() -> dict:
    return {
        "items": [
            "Where is my order?",
            "My UPI payment failed but money was deducted",
            "Why is my ETA delayed?",
            "How can I cancel my order?",
            "I am not receiving OTP",
            "How to add products as a shopkeeper?",
        ]
    }