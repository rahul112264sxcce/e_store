from sqlalchemy import delete, func, select
from sqlalchemy.orm import selectinload

from app.orders.models.orders_models import Address, Order, OrderItem
from app.utils.base_repository import BaseRepository


async def get_order_by_id(db, order_id: int):
    query = (
        select(Order)
        .where(Order.id == order_id)
        .options(
            selectinload(Order.items),
            selectinload(Order.user),
            selectinload(Order.address),
        )
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def create_address(db, data: dict):
    return await BaseRepository.create(db=db, model=Address, data=data)


async def get_address_by_id(db, address_id: int, user_id: int):
    query = select(Address).where(
        Address.id == address_id,
        Address.user_id == user_id,
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_address_by_id_only(db, address_id: int):
    query = select(Address).where(Address.id == address_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_user_addresses(db, user_id: int):
    query = (
        select(Address)
        .where(Address.user_id == user_id)
        .order_by(Address.is_default.desc(), Address.created_at.desc())
    )
    result = await db.execute(query)
    return result.scalars().all()


async def update_address(db, address: Address, data: dict):
    for key, value in data.items():
        setattr(address, key, value)
    await db.commit()
    await db.refresh(address)
    return address


async def delete_address(db, address_id: int, user_id: int):
    query = delete(Address).where(
        Address.id == address_id,
        Address.user_id == user_id,
    )
    await db.execute(query)
    await db.commit()


async def unset_default_addresses(db, user_id: int):
    query = select(Address).where(
        Address.user_id == user_id,
        Address.is_default == True,
    )
    result = await db.execute(query)
    for addr in result.scalars().all():
        addr.is_default = False
    await db.commit()


async def create_order(db, data: dict):
    return await BaseRepository.create(db=db, model=Order, data=data)


async def create_order_item(db, data: dict):
    return await BaseRepository.create(db=db, model=OrderItem, data=data)


async def bulk_create_order_items(db, items_data: list[dict]):
    instances = [OrderItem(**data) for data in items_data]
    db.add_all(instances)
    await db.commit()
    for instance in instances:
        await db.refresh(instance)
    return instances


async def get_order_by_number(db, order_number: str):
    query = (
        select(Order)
        .where(Order.order_number == order_number)
        .options(selectinload(Order.items))
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_user_orders(db, user_id: int):
    query = (
        select(Order)
        .where(Order.user_id == user_id)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc())
    )
    result = await db.execute(query)
    return result.scalars().all()


DELIVERY_VISIBLE_STATUSES = ("shipped", "delivered", "cancelled")


async def get_delivery_orders_paginated(
    db,
    page: int = 1,
    limit: int = 10,
    status: str | None = "shipped",
):
    if status and status not in DELIVERY_VISIBLE_STATUSES:
        status = "shipped"

    count_query = select(func.count(Order.id))
    query = select(Order).options(
        selectinload(Order.items),
        selectinload(Order.user),
        selectinload(Order.address),
    )

    if status:
        count_query = count_query.where(Order.status == status)
        query = query.where(Order.status == status)
    else:
        count_query = count_query.where(Order.status.in_(DELIVERY_VISIBLE_STATUSES))
        query = query.where(Order.status.in_(DELIVERY_VISIBLE_STATUSES))

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * limit
    query = query.order_by(Order.id.desc()).offset(offset).limit(limit)
    result = await db.execute(query)
    orders = result.scalars().all()
    return orders, total


async def get_all_orders_paginated(db, page: int = 1, limit: int = 10):
    count_query = select(func.count(Order.id))
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * limit
    query = (
        select(Order)
        .options(
            selectinload(Order.items),
            selectinload(Order.user),
            selectinload(Order.address),
        )
        .order_by(Order.id.asc())
        .offset(offset)
        .limit(limit)
    )
    result = await db.execute(query)
    orders = result.scalars().all()
    return orders, total


async def update_order_status(
    db,
    order: Order,
    status: str,
    *,
    cancellation_proof_url: str | None = None,
    cancellation_proof_type: str | None = None,
    cancelled_by_user_id: int | None = None,
):
    from datetime import datetime

    from app.orders.services.stock_service import (
        apply_stock_changes_for_status_transition,
    )

    previous_status = order.status
    await apply_stock_changes_for_status_transition(
        db, order, previous_status, status
    )
    order.status = status

    if status == "cancelled":
        order.cancellation_proof_url = cancellation_proof_url
        order.cancellation_proof_type = cancellation_proof_type
        order.cancelled_by_user_id = cancelled_by_user_id
        order.cancelled_at = datetime.utcnow()

    await db.commit()
    await db.refresh(order)
    return order
