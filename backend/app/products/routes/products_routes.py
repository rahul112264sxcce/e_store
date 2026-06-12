from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from ...products.controllers.products_controllers import (
    create_product_controller,
    delete_product_controller,
    get_product_by_id_controller,
    get_products_controller,
    update_product_controller,
)
from ...products.schemas.products_schemas import (
    CreateProductSchema,
    UpdateProductSchema,
)
from app.database.database import get_db
from app.utils.auth_middleware import require_admin


router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


@router.get("/")
async def get_all(
    db: AsyncSession = Depends(get_db),
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    is_featured: Optional[bool] = None,
    is_active: Optional[bool] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
):
    return await get_products_controller(
        db=db,
        page=page,
        limit=limit,
        search=search,
        category_id=category_id,
        is_featured=is_featured,
        is_active=is_active,
        sort_by=sort_by,
        sort_order=sort_order,
    )


@router.get("/{product_id}")
async def get_by_id(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    is_active: Optional[bool] = None,
):
    return await get_product_by_id_controller(
        db=db,
        product_id=product_id,
        is_active=is_active,
    )


@router.post("/")
async def create(
    request: CreateProductSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin)
):
    return await create_product_controller(
        db=db,
        data=request.model_dump()
    )


@router.patch("/{product_id}")
async def update(
    product_id: int,
    request: UpdateProductSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await update_product_controller(
        db=db,
        product_id=product_id,
        data=request.model_dump(exclude_unset=True),
    )

@router.delete("/{product_id}")
async def delete(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await delete_product_controller(
        db=db,
        product_id=product_id,
    )