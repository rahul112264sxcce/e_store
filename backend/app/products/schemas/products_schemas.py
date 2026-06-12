from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field, field_validator

from ...utils.base_schemas import validate_required_string


class CreateProductSchema(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    description: Optional[str] = None
    price: Decimal = Field(..., gt=0)
    stock_quantity: int = Field(0, ge=0)
    category_ids: list[int] = Field(..., min_length=1)
    image_url: Optional[str] = None
    image_file_id: Optional[str] = None
    is_active: Optional[bool] = True
    is_featured: Optional[bool] = False

    @field_validator("name")
    def name_validation(cls, value):
        return validate_required_string(value, "Product name")

    @field_validator("category_ids")
    def category_ids_validation(cls, value):
        unique_ids = list(dict.fromkeys(value))
        if len(unique_ids) != len(value):
            raise ValueError("Duplicate category IDs are not allowed")
        if any(category_id <= 0 for category_id in unique_ids):
            raise ValueError("Each category ID must be greater than 0")
        return unique_ids


class UpdateProductSchema(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    description: Optional[str] = None
    price: Optional[Decimal] = Field(default=None, gt=0)
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    category_ids: Optional[list[int]] = Field(default=None, min_length=1)
    image_url: Optional[str] = None
    image_file_id: Optional[str] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None

    @field_validator("name")
    def name_validation(cls, value):
        if value is None:
            return value
        return validate_required_string(value, "Product name")

    @field_validator("category_ids")
    def category_ids_validation(cls, value):
        if value is None:
            return value

        unique_ids = list(dict.fromkeys(value))
        if len(unique_ids) != len(value):
            raise ValueError("Duplicate category IDs are not allowed")
        if any(category_id <= 0 for category_id in unique_ids):
            raise ValueError("Each category ID must be greater than 0")
        return unique_ids
