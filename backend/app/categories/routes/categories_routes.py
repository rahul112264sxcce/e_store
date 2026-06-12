from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from ...categories.controllers.categories_controllers import(
    create_category_controller,
    get_categories_controller,
    get_category_by_id_controller,
    update_category_controller
    )
from ...categories.controllers.categories_controllers import(
    delete_category_controller
)
from ...database.database import get_db
from app.utils.auth_middleware import require_admin
from ...categories.schemas.categories_schemas import (
    CreateCategorySchema,
    UpdateCategorySchema    
)

router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)

@router.patch("/{category_id}")
async def update(
    category_id: int,
    request: UpdateCategorySchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin)
):
    return await update_category_controller(
        db=db,
        category_id=category_id,
        data=request.model_dump(
            exclude_unset=True
        )
    )

from typing import Optional


@router.get("/")
async def get_all(
    db: AsyncSession = Depends(get_db),
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    # is_active: Optional[bool] = None,
    parent_id: Optional[int] = None,
    top_level_only: bool = False,
    subcategories_only: bool = False,
):

    return await get_categories_controller(
        db=db,
        page=page,
        limit=limit,
        search=search,
        # is_active=is_active,
        parent_id=parent_id,
        top_level_only=top_level_only,
        subcategories_only=subcategories_only,
    )
    
@router.get("/{category_id}")
async def get_by_id(
    category_id: int,
    db: AsyncSession = Depends(get_db),
):
    return await get_category_by_id_controller(
        db=db,
        category_id=category_id
    )

@router.post("/")
async def create(
    request: CreateCategorySchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin)
):
    return await create_category_controller(
        db=db,
        data=request.model_dump()
    )
    


@router.delete("/{category_id}")
async def delete(
    category_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin)
):
    return await delete_category_controller(
        db=db,
        category_id=category_id
    )
    
