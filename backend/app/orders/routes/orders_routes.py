from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.database import get_db
from app.orders.controllers.orders_controllers import (
    create_address_controller,
    get_addresses_controller,
    update_address_controller,
    delete_address_controller,
    create_order_controller,
    get_user_orders_controller,
    get_order_detail_controller,
    get_order_detail_admin_controller,
    get_all_orders_controller,
    get_delivery_orders_controller,
    get_delivery_order_detail_controller,
    update_order_status_controller,
    update_delivery_order_status_controller,
    send_order_confirmation_controller,
)
from app.orders.schemas.orders_schemas import (
    AddressCreateSchema,
    AddressUpdateSchema,
    CreateOrderSchema,
    UpdateOrderStatusSchema,
    DeliveryUpdateStatusSchema,
)
from app.utils.auth_middleware import (
    get_current_user,
    require_admin,
    require_delivery_agent,
)

router = APIRouter(
    prefix="/orders",
    tags=["Orders"],
)

@router.post("/{order_id}/send-confirmation")
async def send_order_confirmation(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await send_order_confirmation_controller(db=db, order_id=order_id)

@router.post("/address")
async def create_address(
    request: AddressCreateSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await create_address_controller(db, current_user.id, request)


@router.get("/address")
async def get_addresses(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await get_addresses_controller(db, current_user.id)


@router.patch("/address/{address_id}")
async def update_address(
    address_id: int,
    request: AddressUpdateSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await update_address_controller(db, current_user.id, address_id, request)


@router.delete("/address/{address_id}")
async def delete_address(
    address_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await delete_address_controller(db, current_user.id, address_id)


@router.post("/create")
async def create_order(
    request: CreateOrderSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await create_order_controller(db, current_user.id, request)


@router.get("/")
async def get_user_orders(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await get_user_orders_controller(db, current_user.id)


@router.get("/delivery")
async def delivery_get_orders(
    page: int = 1,
    limit: int = 10,
    status: str | None = "shipped",
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_delivery_agent),
):
    return await get_delivery_orders_controller(
        db, page=page, limit=limit, status=status
    )


@router.get("/delivery/{order_id}")
async def delivery_get_order_detail(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_delivery_agent),
):
    return await get_delivery_order_detail_controller(db, order_id)


@router.get("/{order_id}")
async def get_order_detail(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await get_order_detail_controller(db, current_user.id, order_id)


@router.get("/admin/all")
async def admin_get_all_orders(
    page: int = 1,
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await get_all_orders_controller(db, page=page, limit=limit)


@router.get("/admin/{order_id}")
async def admin_get_order_detail(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await get_order_detail_admin_controller(db, order_id)


@router.patch("/{order_id}/status")
async def update_order_status(
    order_id: int,
    request: UpdateOrderStatusSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await update_order_status_controller(
        db, order_id, request, actor=current_user
    )


@router.patch("/{order_id}/delivery-status")
async def update_delivery_order_status(
    order_id: int,
    request: DeliveryUpdateStatusSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_delivery_agent),
):
    return await update_delivery_order_status_controller(
        db, order_id, request, actor=current_user
    )
