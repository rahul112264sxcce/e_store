from decimal import Decimal
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, field_validator, model_validator


class AddressCreateSchema(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=150)
    phone_number: str = Field(..., min_length=10, max_length=20)
    address_line1: str = Field(..., min_length=1, max_length=255)
    address_line2: Optional[str] = None
    city: str = Field(..., min_length=1, max_length=100)
    state: str = Field(..., min_length=1, max_length=100)
    pincode: str = Field(..., min_length=4, max_length=20)
    country: str = Field(default="India", max_length=100)
    is_default: bool = False


class AddressUpdateSchema(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    phone_number: Optional[str] = Field(default=None, min_length=10, max_length=20)
    address_line1: Optional[str] = Field(default=None, min_length=1, max_length=255)
    address_line2: Optional[str] = None
    city: Optional[str] = Field(default=None, min_length=1, max_length=100)
    state: Optional[str] = Field(default=None, min_length=1, max_length=100)
    pincode: Optional[str] = Field(default=None, min_length=4, max_length=20)
    country: Optional[str] = Field(default=None, max_length=100)
    is_default: Optional[bool] = None


class CreateOrderSchema(BaseModel):
    address_id: int = Field(..., gt=0)
    payment_method: str = Field(default="razorpay")
    notes: Optional[str] = None

    @field_validator("payment_method")
    @classmethod
    def validate_payment_method(cls, value):
        if value not in ("razorpay", "cod"):
            raise ValueError("payment_method must be 'razorpay' or 'cod'")
        return value


class UpdateOrderStatusSchema(BaseModel):
    status: str = Field(...)

    @field_validator("status")
    @classmethod
    def validate_status(cls, value):
        allowed = ("pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded")
        if value not in allowed:
            raise ValueError(f"status must be one of {allowed}")
        return value


class DeliveryUpdateStatusSchema(BaseModel):
    status: str = Field(...)
    proof_url: Optional[str] = None
    proof_type: Optional[str] = None
    notes: Optional[str] = None

    @field_validator("status")
    @classmethod
    def validate_status(cls, value):
        allowed = ("delivered", "cancelled")
        if value not in allowed:
            raise ValueError("status must be 'delivered' or 'cancelled'")
        return value

    @field_validator("proof_type")
    @classmethod
    def validate_proof_type(cls, value):
        if value is None:
            return value
        allowed = ("call_log", "whatsapp")
        if value not in allowed:
            raise ValueError("proof_type must be 'call_log' or 'whatsapp'")
        return value

    @model_validator(mode="after")
    def validate_cancellation_proof(self):
        if self.status == "cancelled":
            if not self.proof_url or not self.proof_type:
                raise ValueError(
                    "proof_url and proof_type are required when cancelling an order"
                )
        return self


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    snap_price: float
    total_price: float
    created_at: Optional[datetime] = None


class OrderResponse(BaseModel):
    id: int
    user_id: int
    address_id: int
    order_number: str
    status: str
    total_amount: float
    payment_method: str
    notes: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    items: list[OrderItemResponse] = []
