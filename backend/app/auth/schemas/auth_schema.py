from datetime import datetime
from enum import Enum
from pydantic import (BaseModel,EmailStr,Field,field_validator,model_validator)
from app.utils.base_schemas import (
    validate_required_string,
    validate_password,
    validate_phone_number,
    validate_gender,
    validate_email
)
from typing import Optional

class UserRole(str, Enum):
    CUSTOMER = "customer"
    ADMIN = "admin"
    STAFF = "staff"
    SUPER_ADMIN = "super_admin"
    DELIVERY_AGENT = "delivery_agent"
    
class RegisterSchema(BaseModel):
    email: str
    phone_number: Optional[str] = None
    password: str 
    first_name: str
    last_name: Optional[str] = None
    gender: Optional[str] = None

    @field_validator("email")
    def email_validation(cls, value):
        return validate_email(value)

    @field_validator("first_name")
    def first_name_validation(cls, value):
        return validate_required_string(
            value,
            "First name"
        )

    @field_validator("last_name")
    def last_name_validation(cls, value):
        if value is None:
            return value
        return validate_required_string(
            value,
            "Last name"
        )

    @field_validator("password")
    def password_validation(cls, value):
        return validate_password(value)

    @field_validator("phone_number")
    def phone_number_validation(cls, value):
        if value is None:
            return value
        return validate_phone_number(value)

    @field_validator("gender")
    def gender_validation(cls, value):
        if value is None:
            return value
        return validate_gender(value)


class LoginSchema(BaseModel):
    email: str
    password: str

    @field_validator("email")
    def email_validation(cls, value):
        return validate_email(value)
        
    @field_validator("password")
    def password_validation(cls, value):
        return validate_password(value)


class RefreshTokenSchema(BaseModel):
    refresh_token: str = Field(min_length=1)


class RegisterCompleteSchema(BaseModel):
    email: str
    first_name: str
    last_name: Optional[str] = None
    password: str
    confirm_password: str

    @field_validator("email")
    def email_validation(cls, value):
        return validate_email(value)

    @field_validator("first_name")
    def first_name_validation(cls, value):
        return validate_required_string(value, "First name")

    @field_validator("last_name")
    def last_name_validation(cls, value):
        if value is None:
            return value
        return validate_required_string(value, "Last name")

    @field_validator("password")
    def password_validation(cls, value):
        return validate_password(value)

    @field_validator("confirm_password")
    def confirm_password_validation(cls, value, info):
        password = info.data.get("password")
        if password and value != password:
            raise ValueError("Passwords do not match")
        return value


class GoogleAuthSchema(BaseModel):
    id_token: str = Field(min_length=1)


class UserResponseSchema(BaseModel):
    id: int
    email: str
    phone_number: Optional[str]
    first_name: str
    last_name: Optional[str]
    role: str   
    profile_image: Optional[str]
    last_login: Optional[datetime]
    gender: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime
    deleted_at: Optional[datetime]


    class Config:

        from_attributes = True
        

class ChangePasswordSchema(BaseModel):
    new_password: str = Field(..., min_length=8)
    confirm_password: str = Field(..., min_length=8)

    @field_validator("new_password", "confirm_password")
    def password_validation(cls, value):
        return validate_password(value)

    @model_validator(mode="after")
    def passwords_match(self):
        if self.new_password != self.confirm_password:
            raise ValueError("Passwords do not match")
        return self