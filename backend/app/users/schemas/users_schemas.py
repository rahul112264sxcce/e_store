from datetime import datetime
from typing import Optional

from pydantic import BaseModel, field_validator

from app.auth.schemas.auth_schema import UserRole


class UpdateUserRoleSchema(BaseModel):
    role: UserRole

    @field_validator("role", mode="before")
    @classmethod
    def normalize_role(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value


class UserListItemSchema(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: Optional[str]
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
