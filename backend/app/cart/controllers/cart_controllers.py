from app.cart.schemas.cart_schemas import (
    AddCartItemSchema,
    MergeCartSchema,
    UpdateCartItemSchema,
)
from app.cart.services.cart_services import (
    add_cart_item_service,
    clear_cart_service,
    get_cart_service,
    merge_cart_service,
    remove_cart_item_service,
    update_cart_item_service,
)
from app.utils.api_response import success_response


async def get_cart_controller(db, user_id: int):
    data = await get_cart_service(db, user_id)
    return success_response(
        message="Cart fetched successfully",
        data=data,
        status_code=200,
    )


async def add_cart_item_controller(db, user_id: int, request: AddCartItemSchema):
    data = await add_cart_item_service(
        db=db,
        user_id=user_id,
        product_id=request.product_id,
        quantity=request.quantity,
    )
    return success_response(
        message="Item added to cart",
        data=data,
        status_code=200,
    )


async def update_cart_item_controller(
    db,
    user_id: int,
    product_id: int,
    request: UpdateCartItemSchema,
):
    data = await update_cart_item_service(
        db=db,
        user_id=user_id,
        product_id=product_id,
        quantity=request.quantity,
    )
    return success_response(
        message="Cart item updated",
        data=data,
        status_code=200,
    )


async def remove_cart_item_controller(db, user_id: int, product_id: int):
    data = await remove_cart_item_service(
        db=db,
        user_id=user_id,
        product_id=product_id,
    )
    return success_response(
        message="Cart item removed",
        data=data,
        status_code=200,
    )


async def clear_cart_controller(db, user_id: int):
    data = await clear_cart_service(db, user_id)
    return success_response(
        message="Cart cleared",
        data=data,
        status_code=200,
    )


async def merge_cart_controller(db, user_id: int, request: MergeCartSchema):
    items = [item.model_dump() for item in request.items]
    data = await merge_cart_service(db, user_id, items)
    return success_response(
        message="Cart merged successfully",
        data=data,
        status_code=200,
    )
