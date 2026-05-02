from fastapi import APIRouter, Depends

from app.dependencies.auth import require_roles
from app.models.enums import UserRole
from app.services.recommendation_service import frequently_bought_together, popular_near_you, recommended_for_user

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("/home")
async def home_recommendations(user: dict = Depends(require_roles(UserRole.CONSUMER))) -> dict:
    user_id = user["id"]
    return {
        "frequently_bought_together": await frequently_bought_together(user_id),
        "popular_near_you": await popular_near_you(),
        "recommended_for_you": await recommended_for_user(user_id),
    }
