from pydantic import BaseModel, Field, field_validator
from typing import Optional

from ...utils.base_schemas import validate_required_string


class CreateCategorySchema(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    description: Optional[str] = None
    parent_id: Optional[int] = None
    image_url: Optional[str] = None
    image_file_id: Optional[str] = None
    # sort_order: int = 0
    # is_active: bool = True

    @field_validator("name")
    def name_validation(cls, value):
        return validate_required_string(value, "Category name")


class UpdateCategorySchema(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    image_file_id: Optional[str] = None
    parent_id: Optional[int] = None

    @field_validator("name")
    def name_validation(cls, value):
        if value is None:
            return value
        return validate_required_string(value, "Category name")
