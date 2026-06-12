from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.cart.controllers.cart_controllers import (
    add_cart_item_controller,
    clear_cart_controller,
    get_cart_controller,
    merge_cart_controller,
    remove_cart_item_controller,
    update_cart_item_controller,
)
from app.cart.schemas.cart_schemas import (
    AddCartItemSchema,
    MergeCartSchema,
    UpdateCartItemSchema,
)
from app.database.database import get_db
from app.utils.auth_middleware import get_current_user

router = APIRouter(
    prefix="/cart",
    tags=["Cart"],
)


@router.get("/")
async def get_cart(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await get_cart_controller(db, current_user.id)


@router.post("/items")
async def add_item(
    request: AddCartItemSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await add_cart_item_controller(db, current_user.id, request)


@router.patch("/items/{product_id}")
async def update_item(
    product_id: int,
    request: UpdateCartItemSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await update_cart_item_controller(
        db,
        current_user.id,
        product_id,
        request,
    )


@router.delete("/items/{product_id}")
async def remove_item(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await remove_cart_item_controller(db, current_user.id, product_id)


@router.delete("/")
async def clear_cart(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await clear_cart_controller(db, current_user.id)


@router.post("/merge")
async def merge_cart(
    request: MergeCartSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await merge_cart_controller(db, current_user.id, request)
