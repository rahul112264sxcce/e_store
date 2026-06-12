from datetime import datetime

from fastapi_mail import MessageSchema, MessageType

from app.payment.repositories.payment_repositories import get_payment_by_order_id
from app.utils.fast_mail import fm
from app.utils.mail_templates import order_confirmation_html
from app.notification.schemas.notification_schemas import NotificationType
from app.notification.services.notification_services import create_notification_service
from app.cart.repositories.cart_repository import (
    get_cart_by_user_id,
    get_cart_items_with_products,
    clear_cart_items,
    get_active_product_for_cart,
)
from app.orders.models.orders_models import Order
from app.orders.repositories.orders_repositoriess import (
    create_address,
    create_order,
    bulk_create_order_items,
    get_address_by_id,
    get_user_addresses,
    update_address,
    delete_address,
    unset_default_addresses,
    get_order_by_id,
    get_user_orders,
    get_all_orders_paginated,
    get_delivery_orders_paginated,
    update_order_status,
    get_order_by_number,
)
from app.auth.schemas.auth_schema import UserRole
from app.utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)

ADMIN_TRANSITIONS = {
    "pending": ["confirmed", "cancelled"],
    "confirmed": ["processing", "cancelled"],
    "processing": ["shipped", "cancelled"],
    "shipped": [],
    "delivered": ["refunded"],
    "cancelled": [],
    "refunded": [],
}

DELIVERY_TRANSITIONS = {
    "shipped": ["delivered", "cancelled"],
}

def _format_customer_name(user) -> str:
    if not user:
        return "Unknown"
    parts = [user.first_name, user.last_name or ""]
    return " ".join(part for part in parts if part).strip() or "Unknown"


def _format_delivery_address(address) -> str:
    if not address:
        return ""
    lines = [
        address.address_line1,
        address.address_line2,
        f"{address.city}, {address.state} {address.pincode}",
        address.country,
    ]
    return ", ".join(line for line in lines if line)


def _display_order_status(status: str) -> str:
    if status == "processing":
        return "packed"
    if status == "shipped":
        return "shipped"
    return status


def _cancellation_fields(order) -> dict:
    return {
        "cancellation_proof_url": order.cancellation_proof_url,
        "cancellation_proof_type": order.cancellation_proof_type,
        "cancelled_by_user_id": order.cancelled_by_user_id,
        "cancelled_at": order.cancelled_at.isoformat() if order.cancelled_at else None,
    }


def _admin_order_list_item_to_dict(order, payment) -> dict:
    return {
        "id": order.id,
        "order_number": order.order_number,
        "customer_name": _format_customer_name(order.user),
        "total_amount": float(order.total_amount),
        "payment_status": payment.status if payment else "pending",
        "order_status": _display_order_status(order.status),
        "status": order.status,
        "created_at": order.created_at.isoformat() if order.created_at else None,
    }


def _admin_order_detail_to_dict(order, payment) -> dict:
    address = order.address
    user = order.user
    return {
        **_order_to_dict(order),
        "customer_name": _format_customer_name(user),
        "email": user.email if user else "",
        "phone_number": address.phone_number if address else (user.phone_number if user else ""),
        "delivery_address": _format_delivery_address(address),
        "payment_status": payment.status if payment else "pending",
        "order_status": _display_order_status(order.status),
        **_cancellation_fields(order),
    }


def _delivery_order_list_item_to_dict(order, payment) -> dict:
    address = order.address
    return {
        "id": order.id,
        "order_number": order.order_number,
        "customer_name": _format_customer_name(order.user),
        "phone_number": address.phone_number if address else "",
        "delivery_address": _format_delivery_address(address),
        "total_amount": float(order.total_amount),
        "payment_status": payment.status if payment else "pending",
        "order_status": _display_order_status(order.status),
        "status": order.status,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        **_cancellation_fields(order),
    }


async def send_order_confirmation_service(db, order_id: int) -> dict:
    order = await get_order_by_id(db, order_id)
    if not order:
        raise NotFoundException("Order not found")

    if order.status != "processing":
        raise BadRequestException("Only processing orders can be dispatched")

    user = order.user
    if not user or not user.email:
        raise BadRequestException("Customer email not found")

    order_data = {
        "id": order.id,
        "status": "dispatched",
        "total_amount": float(order.total_amount),
        "items": [
            {
                "name": item.product_name,
                "quantity": item.quantity,
                "price": float(item.snap_price),
            }
            for item in order.items
        ],
    }

    message = MessageSchema(
        subject=f"Order #{order.order_number} Dispatched",
        recipients=[user.email],
        body=order_confirmation_html(order_data, _format_customer_name(user)),
        subtype=MessageType.html,
    )
    await fm.send_message(message)

    updated = await update_order_status(db, order, "shipped")
    payment = await get_payment_by_order_id(db, order_id)
    return _admin_order_detail_to_dict(updated, payment)


def _address_to_dict(address) -> dict:
    return {
        "id": address.id,
        "user_id": address.user_id,
        "full_name": address.full_name,
        "phone_number": address.phone_number,
        "address_line1": address.address_line1,
        "address_line2": address.address_line2,
        "city": address.city,
        "state": address.state,
        "pincode": address.pincode,
        "country": address.country,
        "is_default": address.is_default,
        "created_at": address.created_at,
        "updated_at": address.updated_at,
    }


def _order_item_to_dict(item) -> dict:
    return {
        "id": item.id,
        "product_id": item.product_id,
        "product_name": item.product_name,
        "quantity": item.quantity,
        "snap_price": float(item.snap_price),
        "total_price": float(item.total_price),
        "created_at": item.created_at,
    }


def _order_to_dict(order) -> dict:
    return {
        "id": order.id,
        "user_id": order.user_id,
        "address_id": order.address_id,
        "order_number": order.order_number,
        "status": order.status,
        "total_amount": float(order.total_amount),
        "payment_method": order.payment_method,
        "notes": order.notes,
        "created_at": order.created_at,
        "updated_at": order.updated_at,
        "items": [_order_item_to_dict(item) for item in order.items],
    }


def _generate_order_number() -> str:
    timestamp = datetime.utcnow().strftime("%y%m%d%H%M%S%f")
    return f"ORD-{timestamp}"


async def create_address_service(db, user_id: int, data: dict):
    try:
        if data.get("is_default"):
            await unset_default_addresses(db, user_id)

        payload = {**data, "user_id": user_id}
        address = await create_address(db, payload)
        return _address_to_dict(address)
    except Exception as e:
        await db.rollback()
        print("CREATE ADDRESS ERROR =>", str(e))
        raise InternalServerException("Something went wrong while creating address")


async def get_addresses_service(db, user_id: int):
    addresses = await get_user_addresses(db, user_id)
    return [_address_to_dict(addr) for addr in addresses]


async def update_address_service(db, user_id: int, address_id: int, data: dict):
    try:
        address = await get_address_by_id(db, address_id, user_id)
        if not address:
            raise NotFoundException("Address not found")

        if data.get("is_default"):
            await unset_default_addresses(db, user_id)

        updated = await update_address(db, address, data)
        return _address_to_dict(updated)
    except NotFoundException:
        raise
    except Exception as e:
        await db.rollback()
        print("UPDATE ADDRESS ERROR =>", str(e))
        raise InternalServerException("Something went wrong while updating address")


async def delete_address_service(db, user_id: int, address_id: int):
    try:
        address = await get_address_by_id(db, address_id, user_id)
        if not address:
            raise NotFoundException("Address not found")
        await delete_address(db, address_id, user_id)
        return {"message": "Address deleted successfully"}
    except NotFoundException:
        raise
    except Exception as e:
        await db.rollback()
        print("DELETE ADDRESS ERROR =>", str(e))
        raise InternalServerException("Something went wrong while deleting address")


async def create_order_service(db, user_id: int, address_id: int, payment_method: str, notes: str | None):
    try:
        address = await get_address_by_id(db, address_id, user_id)
        if not address:
            raise BadRequestException("Address not found")

        cart = await get_cart_by_user_id(db, user_id)
        if not cart or not cart.items:
            raise BadRequestException("Cart is empty")

        rows = await get_cart_items_with_products(db, cart.id)
        if not rows:
            raise BadRequestException("Cart is empty or products unavailable")

        if payment_method not in ("razorpay", "cod"):
            raise BadRequestException("Invalid payment method")

        total_amount = 0
        items_data = []

        for cart_item, product, _ in rows:
            if product.is_deleted or not product.is_active:
                raise BadRequestException(f"Product '{product.name}' is no longer available")

            if cart_item.quantity > product.stock_quantity:
                raise BadRequestException(
                    f"Insufficient stock for '{product.name}'. Only {product.stock_quantity} available"
                )

            item_total = float(cart_item.snap_price) * cart_item.quantity
            total_amount += item_total

            items_data.append({
                "product_id": product.id,
                "product_name": product.name,
                "quantity": cart_item.quantity,
                "snap_price": cart_item.snap_price,
                "total_price": item_total,
            })

        order_number = _generate_order_number()

        order = await create_order(db, {
            "user_id": user_id,
            "address_id": address_id,
            "order_number": order_number,
            "status": "pending",
            "total_amount": total_amount,
            "payment_method": payment_method,
            "notes": notes,
        })

        for item in items_data:
            item["order_id"] = order.id
        await bulk_create_order_items(db, items_data)

        await create_notification_service(
            db=db,
            message=f"New order {order_number} placed",
            type=NotificationType.ORDER,
            reference_id=order.id,
        )

        await clear_cart_items(db, cart.id)

        result = await get_order_by_id(db, order.id)
        return _order_to_dict(result)

    except BadRequestException:
        raise
    except Exception as e:
        await db.rollback()
        print("CREATE ORDER ERROR =>", str(e))
        raise InternalServerException("Something went wrong while creating order")


async def get_user_orders_service(db, user_id: int):
    orders = await get_user_orders(db, user_id)
    return [_order_to_dict(order) for order in orders]


async def get_order_detail_service(db, user_id: int, order_id: int):
    order = await get_order_by_id(db, order_id)
    if not order or order.user_id != user_id:
        raise NotFoundException("Order not found")
    return _order_to_dict(order)


async def get_order_detail_admin_service(db, order_id: int):
    order = await get_order_by_id(db, order_id)
    if not order:
        raise NotFoundException("Order not found")
    payment = await get_payment_by_order_id(db, order_id)
    return _admin_order_detail_to_dict(order, payment)


async def get_all_orders_service(db, page: int = 1, limit: int = 10):
    orders, total = await get_all_orders_paginated(db, page=page, limit=limit)
    data = []
    for order in orders:
        payment = await get_payment_by_order_id(db, order.id)
        data.append(_admin_order_list_item_to_dict(order, payment))

    total_pages = max(1, (total + limit - 1) // limit)
    return {
        "data": data,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
        },
    }


async def update_order_status_service(db, order_id: int, status: str, actor):
    try:
        order = await get_order_by_id(db, order_id)
        if not order:
            raise NotFoundException("Order not found")

        if actor.role not in (UserRole.ADMIN, UserRole.SUPER_ADMIN):
            raise BadRequestException("Only admins can update order status")

        if status not in ADMIN_TRANSITIONS.get(order.status, []):
            raise BadRequestException(
                f"Cannot transition from '{order.status}' to '{status}'"
            )

        updated = await update_order_status(db, order, status)
        payment = await get_payment_by_order_id(db, order_id)
        return _admin_order_detail_to_dict(updated, payment)
    except (NotFoundException, BadRequestException):
        raise
    except Exception as e:
        await db.rollback()
        print("UPDATE ORDER STATUS ERROR =>", str(e))
        raise InternalServerException("Something went wrong while updating order status")


async def get_delivery_orders_service(
    db,
    page: int = 1,
    limit: int = 10,
    status: str | None = "shipped",
):
    orders, total = await get_delivery_orders_paginated(
        db, page=page, limit=limit, status=status
    )
    data = []
    for order in orders:
        payment = await get_payment_by_order_id(db, order.id)
        data.append(_delivery_order_list_item_to_dict(order, payment))

    total_pages = max(1, (total + limit - 1) // limit)
    return {
        "data": data,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
        },
    }


async def get_delivery_order_detail_service(db, order_id: int):
    order = await get_order_by_id(db, order_id)
    if not order:
        raise NotFoundException("Order not found")

    if order.status not in ("shipped", "delivered", "cancelled"):
        raise NotFoundException("Order not found")

    payment = await get_payment_by_order_id(db, order_id)
    return _admin_order_detail_to_dict(order, payment)


async def update_delivery_order_status_service(db, order_id: int, actor, data: dict):
    try:
        if actor.role != UserRole.DELIVERY_AGENT:
            raise BadRequestException("Only delivery agents can update delivery status")

        order = await get_order_by_id(db, order_id)
        if not order:
            raise NotFoundException("Order not found")

        status = data["status"]
        if status not in DELIVERY_TRANSITIONS.get(order.status, []):
            raise BadRequestException(
                f"Cannot transition from '{order.status}' to '{status}'"
            )

        if status == "cancelled":
            updated = await update_order_status(
                db,
                order,
                status,
                cancellation_proof_url=data.get("proof_url"),
                cancellation_proof_type=data.get("proof_type"),
                cancelled_by_user_id=actor.id,
            )
        else:
            updated = await update_order_status(db, order, status)

        payment = await get_payment_by_order_id(db, order_id)
        return _admin_order_detail_to_dict(updated, payment)
    except (NotFoundException, BadRequestException):
        raise
    except Exception as e:
        await db.rollback()
        print("UPDATE DELIVERY ORDER STATUS ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while updating delivery order status"
        )
