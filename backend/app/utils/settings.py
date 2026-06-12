import os
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    MAIL_USERNAME: str = ""
    MAIL_PASSWORD: str = ""
    MAIL_FROM: str = ""
    MAIL_PORT: int = 465
    MAIL_SERVER: str = ""
    MAIL_FROM_NAME: str = ""

    MAIL_STARTTLS: bool = False
    MAIL_SSL_TLS: bool = True

    USE_CREDENTIALS: bool = True
    VALIDATE_CERTS: bool = True
    
    frontend_url: str = "http://localhost:3000"
    jwt_secret: str = ""
    oauth_google_client_id: str = ""


@lru_cache
def get_settings() -> Settings:
    return Settings()
