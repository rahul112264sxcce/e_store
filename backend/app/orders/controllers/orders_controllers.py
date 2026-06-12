from sqlalchemy.ext.asyncio import AsyncSession
from app.orders.schemas.orders_schemas import (
    AddressCreateSchema,
    AddressUpdateSchema,
    CreateOrderSchema,
    UpdateOrderStatusSchema,
    DeliveryUpdateStatusSchema,
)
from app.orders.services.orders_services import (
    create_address_service,
    get_addresses_service,
    update_address_service,
    delete_address_service,
    create_order_service,
    get_user_orders_service,
    get_order_detail_service,
    get_order_detail_admin_service,
    get_all_orders_service,
    get_delivery_orders_service,
    get_delivery_order_detail_service,
    update_order_status_service,
    update_delivery_order_status_service,
    send_order_confirmation_service,
)
from app.utils.api_response import success_response

async def send_order_confirmation_controller(
    db: AsyncSession,
    order_id: int,
):
    response = await send_order_confirmation_service(db=db, order_id=order_id)
    return success_response(
        message="Order confirmation email sent",
        data=response,
        status_code=200
    )

async def create_address_controller(
    db,
    user_id: int,
    request: AddressCreateSchema
):
    data = await create_address_service(db, user_id, request.model_dump())
    return success_response(
        message="Address created successfully",
        data=data,
        status_code=201
    )


async def get_addresses_controller(
    db,
    user_id: int
):
    data = await get_addresses_service(db, user_id)
    return success_response(
        message="Addresses fetched successfully",
        data=data,
        status_code=200
)


async def update_address_controller(
    db,
    user_id: int,
    address_id: int,
    request: AddressUpdateSchema
):
    data = await update_address_service(db, user_id, address_id, request.model_dump(exclude_unset=True))
    return success_response(
        message="Address updated successfully",
        data=data,
        status_code=200
)


async def delete_address_controller(
    db,
    user_id: int,
    address_id: int
):
    data = await delete_address_service(db, user_id, address_id)
    return success_response(
        message="Address deleted successfully",
        data=data,
        status_code=200
    )


async def create_order_controller(
    db,
    user_id: int,
    request: CreateOrderSchema
):
    data = await create_order_service(
        db=db,
        user_id=user_id,
        address_id=request.address_id,
        payment_method=request.payment_method,
        notes=request.notes,
    )
    return success_response(
        message="Order created successfully",
        data=data,
        status_code=201
    )


async def get_user_orders_controller(
    db,
    user_id: int
):
    data = await get_user_orders_service(db, user_id)
    return success_response(
        message="Orders fetched successfully",
        data=data,
        status_code=200
    )


async def get_order_detail_controller(
    db,
    user_id: int,
    order_id: int
):
    data = await get_order_detail_service(db, user_id, order_id)
    return success_response(
        message="Order fetched successfully",
        data=data,
        status_code=200
    )


async def get_order_detail_admin_controller(
    db,
    order_id: int
):
    data = await get_order_detail_admin_service(db, order_id)
    return success_response(
        message="Order fetched successfully",
        data=data,
        status_code=200
    )


async def get_all_orders_controller(db, page: int = 1, limit: int = 10):
    data = await get_all_orders_service(db, page=page, limit=limit)
    return success_response(
        message="Orders fetched successfully",
        data=data,
        status_code=200,
    )


async def update_order_status_controller(
    db,
    order_id: int,
    request: UpdateOrderStatusSchema,
    actor,
):
    data = await update_order_status_service(
        db, order_id, request.status, actor=actor
    )
    return success_response(
        message="Order status updated successfully",
        data=data,
        status_code=200
    )


async def get_delivery_orders_controller(
    db,
    page: int = 1,
    limit: int = 10,
    status: str | None = "shipped",
):
    data = await get_delivery_orders_service(
        db, page=page, limit=limit, status=status
    )
    return success_response(
        message="Delivery orders fetched successfully",
        data=data,
        status_code=200,
    )


async def get_delivery_order_detail_controller(db, order_id: int):
    data = await get_delivery_order_detail_service(db, order_id)
    return success_response(
        message="Delivery order fetched successfully",
        data=data,
        status_code=200,
    )


async def update_delivery_order_status_controller(
    db,
    order_id: int,
    request: DeliveryUpdateStatusSchema,
    actor,
):
    data = await update_delivery_order_status_service(
        db,
        order_id,
        actor,
        request.model_dump(exclude_unset=True),
    )
    return success_response(
        message="Delivery order status updated successfully",
        data=data,
        status_code=200,
    )
