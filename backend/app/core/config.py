from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Vyapaari API"
    env: str = "development"

    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "vyapaari"

    jwt_secret_key: str = "change-this-secret"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 30

    cors_origins: List[str] = ["http://localhost:5173"]
    mock_otp: bool = True
    enable_real_upi: bool = False

    twilio_account_sid: str | None = None
    twilio_auth_token: str | None = None
    twilio_verify_service_sid: str | None = None

    razorpay_key_id: str | None = None
    razorpay_key_secret: str | None = None

    gst_percent: float = 5.0
    platform_commission_percent: float = 8.0
    delivery_incentive_percent: float = 70.0
    base_delivery_fee: float = 20.0
    crowd_surge_step: float = 5.0

    ai_helpdesk_enabled: bool = True
    ai_helpdesk_provider: str = "local"
    ai_helpdesk_api_key: str | None = None
    ai_helpdesk_model: str = "gpt-4o-mini"
    ai_helpdesk_ollama_url: str = "http://localhost:11434"
    ai_helpdesk_ollama_model: str = "llama3.2:3b"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
