from pydantic import BaseModel, Field, field_validator
from datetime import datetime

from ...utils.base_schemas import validate_required_string


class FeaturedBannerCreate(BaseModel):
    image_url: str = Field(..., min_length=1, max_length=1000)
    redirect_url: str | None = Field(default=None, max_length=1000)
    is_active: bool = True

    @field_validator("image_url")
    @classmethod
    def image_url_validation(cls, value: str):
        return validate_required_string(value, "Image URL")


class FeaturedBannerUpdate(BaseModel):
    image_url: str | None = Field(default=None, min_length=1, max_length=1000)
    redirect_url: str | None = Field(default=None, max_length=1000)
    is_active: bool | None = None

    @field_validator("image_url")
    @classmethod
    def image_url_validation(cls, value: str | None):
        if value is None:
            return value
        return validate_required_string(value, "Image URL")


class FeaturedBannerResponse(BaseModel):
    id: int
    image_url: str
    redirect_url: str | None
    is_active: bool
    created_at: datetime

    model_config = {
        "from_attributes": True
    }