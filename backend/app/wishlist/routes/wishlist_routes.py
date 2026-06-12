from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.utils.jwt import get_current_user
from app.wishlist.controllers.wishlist_controllers import (
    create_wishlist_controller,
    delete_wishlist_controller,
    get_wishlist_controller,
)
from app.wishlist.schemas.wishlist_schemas import WishlistCreateSchema

router = APIRouter(
    prefix="/wishlists",
    tags=["Wishlists"],
)


@router.get("/")
async def get_wishlist(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await get_wishlist_controller(
        db=db,
        user_id=current_user["user_id"],
    )


@router.post("/")
async def create(
    request: WishlistCreateSchema,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await create_wishlist_controller(
        user_id=current_user["user_id"],
        db=db,
        data=request.model_dump(),
    )


@router.delete("/{product_id}")
async def delete_wishlist_item(
    product_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await delete_wishlist_controller(
        db=db,
        user_id=current_user["user_id"],
        product_id=product_id,
    )
