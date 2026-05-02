from fastapi import APIRouter, Depends

from app.dependencies.auth import get_current_user
from app.services.helpers import normalize_document

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me")
async def get_me(user: dict = Depends(get_current_user)) -> dict:
    return normalize_document(user)
