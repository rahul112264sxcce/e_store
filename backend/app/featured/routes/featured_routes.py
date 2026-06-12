from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from ...database.database import get_db
from ...featured.controllers.featured_controllers import (
    create_featured_controller,
    delete_featured_controller,
    get_featured_banner_by_id_controller,
    get_featured_banners_controller,
    update_featured_controller,
)
from ...featured.schemas.featured_schemas import (
    FeaturedBannerCreate,
    FeaturedBannerUpdate,
)
from ...utils.auth_middleware import require_admin

router = APIRouter(
    prefix="/featured",
    tags=["Featured"],
)


@router.get("/")
async def get_all(
    db: AsyncSession = Depends(get_db),
    page: int = 1,
    limit: int = 10,
    is_active: Optional[bool] = True,
):
    return await get_featured_banners_controller(
        db=db,
        page=page,
        limit=limit,
        is_active=is_active,
    )


@router.get("/{banner_id}")
async def get_by_id(
    banner_id: int,
    db: AsyncSession = Depends(get_db),
):
    return await get_featured_banner_by_id_controller(
        db=db,
        banner_id=banner_id,
    )


@router.post("/")
async def create(
    request: FeaturedBannerCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await create_featured_controller(
        db=db,
        data=request.model_dump(),
    )


@router.patch("/{banner_id}")
async def update(
    banner_id: int,
    request: FeaturedBannerUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await update_featured_controller(
        db=db,
        banner_id=banner_id,
        data=request.model_dump(exclude_unset=True),
    )


@router.delete("/{banner_id}")
async def delete(
    banner_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await delete_featured_controller(
        db=db,
        banner_id=banner_id,
    )
