from pydantic import BaseModel, EmailStr,field_validator
from app.utils.base_schemas import (validate_email)

class SubscribeSchema(BaseModel):
    email: EmailStr
    @field_validator("email")
    def email_validation(cls, value):
            return validate_email(value)

class UnsubscribeSchema(BaseModel):
    email: EmailStr
    @field_validator("email")
    def email_validation(cls, value):
            return validate_email(value)