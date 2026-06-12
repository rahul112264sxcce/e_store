from decimal import Decimal
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class CreateRazorpayOrderSchema(BaseModel):
    order_id: int = Field(..., gt=0)


class VerifyPaymentSchema(BaseModel):
    razorpay_order_id: str = Field(...)
    razorpay_payment_id: str = Field(...)
    razorpay_signature: str = Field(...)


class CodPaymentSchema(BaseModel):
    order_id: int = Field(..., gt=0)


class PaymentResponse(BaseModel):
    id: int
    order_id: int
    amount: float
    payment_method: str
    status: str
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    transaction_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class RazorpayOrderResponse(BaseModel):
    razorpay_order_id: str
    amount: float
    currency: str = "INR"
