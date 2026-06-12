from datetime import datetime
from decimal import Decimal

from app.cart.repositories.cart_repository import (
    clear_cart_items,
    create_cart,
    create_cart_item,
    delete_cart_item,
    get_active_product_for_cart,
    get_cart_by_user_id,
    get_cart_item,
    get_cart_items_with_products,
    update_cart_item,
)
from app.utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)


def _decimal_to_float(value) -> float:
    if value is None:
        return 0.0
    return float(value)


def _cart_item_to_dict(cart_item, product, category_name: str) -> dict:
    live_price = _decimal_to_float(product.price)
    return {
        "id": cart_item.id,
        "product_id": cart_item.product_id,
        "quantity": cart_item.quantity,
        "snap_price": _decimal_to_float(cart_item.snap_price),
        "live_price": live_price,
        "name": product.name,
        "image_url": product.image_url,
        "stock_quantity": product.stock_quantity,
        "is_active": product.is_active,
        "category_name": category_name,
        "created_at": cart_item.created_at,
        "updated_at": cart_item.updated_at,
    }


def _cart_to_dict(cart) -> dict:
    return {
        "id": cart.id,
        "user_id": cart.user_id,
        "created_at": cart.created_at,
        "updated_at": cart.updated_at,
    }


async def _get_or_create_cart(db, user_id: int):
    cart = await get_cart_by_user_id(db, user_id)
    if cart:
        return cart
    return await create_cart(db, user_id)


async def _touch_cart(db, cart):
    cart.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(cart)


async def get_cart_service(db, user_id: int):
    cart = await get_cart_by_user_id(db, user_id)
    if not cart:
        return {
            "cart": None,
            "items": [],
        }

    rows = await get_cart_items_with_products(db, cart.id)
    items = [
        _cart_item_to_dict(cart_item, product, category_name)
        for cart_item, product, category_name in rows
    ]

    return {
        "cart": _cart_to_dict(cart),
        "items": items,
    }


async def add_cart_item_service(db, user_id: int, product_id: int, quantity: int):
    product = await get_active_product_for_cart(db, product_id)
    if not product:
        raise NotFoundException("Product not found or unavailable")

    if product.stock_quantity <= 0:
        raise BadRequestException("Product is out of stock")

    cart = await _get_or_create_cart(db, user_id)
    existing = await get_cart_item(db, cart.id, product_id)
    snap_price = product.price

    if existing:
        new_qty = existing.quantity + quantity
        if new_qty > product.stock_quantity:
            raise BadRequestException(
                f"Only {product.stock_quantity} items available in stock"
            )
        await update_cart_item(
            db,
            existing,
            {
                "quantity": new_qty,
                "snap_price": snap_price,
                "updated_at": datetime.utcnow(),
            },
        )
        await _touch_cart(db, cart)
        return await get_cart_service(db, user_id)
    else:
        if quantity > product.stock_quantity:
            raise BadRequestException(
                f"Only {product.stock_quantity} items available in stock"
            )
        await create_cart_item(
            db,
            {
                "cart_id": cart.id,
                "product_id": product_id,
                "quantity": quantity,
                "snap_price": snap_price,
            },
        )

    await _touch_cart(db, cart)
    return await get_cart_service(db, user_id)


async def update_cart_item_service(
    db,
    user_id: int,
    product_id: int,
    quantity: int,
):
    cart = await get_cart_by_user_id(db, user_id)
    if not cart:
        raise NotFoundException("Cart not found")

    item = await get_cart_item(db, cart.id, product_id)
    if not item:
        raise NotFoundException("Cart item not found")

    product = await get_active_product_for_cart(db, product_id)
    if not product:
        raise NotFoundException("Product not found or unavailable")

    if quantity > product.stock_quantity:
        raise BadRequestException(
            f"Only {product.stock_quantity} items available in stock"
        )

    snap_price = product.price
    await update_cart_item(
        db,
        item,
        {
            "quantity": quantity,
            "snap_price": snap_price,
            "updated_at": datetime.utcnow(),
        },
    )
    await _touch_cart(db, cart)
    return await get_cart_service(db, user_id)


async def remove_cart_item_service(db, user_id: int, product_id: int):
    cart = await get_cart_by_user_id(db, user_id)
    if not cart:
        raise NotFoundException("Cart not found")

    item = await get_cart_item(db, cart.id, product_id)
    if not item:
        raise NotFoundException("Cart item not found")

    await delete_cart_item(db, cart.id, product_id)
    await _touch_cart(db, cart)
    return await get_cart_service(db, user_id)


async def clear_cart_service(db, user_id: int):
    cart = await get_cart_by_user_id(db, user_id)
    if not cart:
        return {"cart": None, "items": []}

    await clear_cart_items(db, cart.id)
    await _touch_cart(db, cart)
    return await get_cart_service(db, user_id)


async def merge_cart_service(db, user_id: int, items: list[dict]):
    if not items:
        return await get_cart_service(db, user_id)

    cart = await _get_or_create_cart(db, user_id)

    for entry in items:
        product_id = entry["product_id"]
        quantity = entry["quantity"]
        cookie_snap = entry.get("snap_price")

        product = await get_active_product_for_cart(db, product_id)
        if not product:
            continue

        if product.stock_quantity <= 0:
            continue

        qty = min(quantity, product.stock_quantity)
        snap = (
            Decimal(str(cookie_snap))
            if cookie_snap is not None
            else product.price
        )

        existing = await get_cart_item(db, cart.id, product_id)
        if existing:
            new_qty = min(existing.quantity + qty, product.stock_quantity)
            await update_cart_item(
                db,
                existing,
                {
                    "quantity": new_qty,
                    "snap_price": existing.snap_price,
                    "updated_at": datetime.utcnow(),
                },
            )
        else:
            await create_cart_item(
                db,
                {
                    "cart_id": cart.id,
                    "product_id": product_id,
                    "quantity": qty,
                    "snap_price": snap,
                },
            )

    await _touch_cart(db, cart)
    try:
        return await get_cart_service(db, user_id)
    except Exception as exc:
        raise InternalServerException(
            "Something went wrong while merging cart"
        ) from exc
