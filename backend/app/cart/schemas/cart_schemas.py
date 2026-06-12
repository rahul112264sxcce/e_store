from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class AddCartItemSchema(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(default=1, ge=1)


class UpdateCartItemSchema(BaseModel):
    quantity: int = Field(ge=1)


class CartMergeItemSchema(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(ge=1)
    snap_price: Optional[Decimal] = None

    @field_validator("snap_price")
    @classmethod
    def snap_price_non_negative(cls, value):
        if value is not None and value < 0:
            raise ValueError("snap_price must be non-negative")
        return value


class MergeCartSchema(BaseModel):
    items: list[CartMergeItemSchema] = Field(default_factory=list)
