
from app.utils.api_response import success_response
from app.wishlist.services.wishlist_services import (
    create_wishlist_service,
    delete_wishlist_service,
    get_wishlist_service,
)


async def get_wishlist_controller(db, user_id: int):
    response = await get_wishlist_service(db=db, user_id=user_id)
    return success_response(
        message="Wishlist fetched successfully",
        data=response,
        status_code=200,
    )


async def create_wishlist_controller(
    db,
    user_id,
    data: dict
):
    response = await create_wishlist_service(
        db=db,
        user_id=user_id,
        data=data
    )
    return success_response(
        message="Wishlist added Successfully",
        data=response,
        status_code=201
    )


async def delete_wishlist_controller(db, user_id: int, product_id: int):
    response = await delete_wishlist_service(
        db=db,
        user_id=user_id,
        product_id=product_id,
    )
    return success_response(
        message="Wishlist item removed successfully",
        data=response,
        status_code=200,
    )