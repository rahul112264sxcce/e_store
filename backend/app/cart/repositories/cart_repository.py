from sqlalchemy import delete, func, select
from sqlalchemy.orm import selectinload

from app.cart.models.cart_models import Cart, CartItem
from app.categories.models.categories_models import Category
from app.products.models.products_models import Product, product_categories
from app.utils.base_repository import BaseRepository


async def get_cart_by_user_id(db, user_id: int):
    query = (
        select(Cart)
        .where(Cart.user_id == user_id)
        .options(selectinload(Cart.items))
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def create_cart(db, user_id: int):
    return await BaseRepository.create(
        db=db,
        model=Cart,
        data={"user_id": user_id},
    )


async def get_cart_item(db, cart_id: int, product_id: int):
    query = select(CartItem).where(
        CartItem.cart_id == cart_id,
        CartItem.product_id == product_id,
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_cart_items_with_products(db, cart_id: int):
    query = (
        select(
            CartItem,
            Product,
            func.group_concat(Category.name.distinct()).label("category_name"),
        )
        .join(Product, CartItem.product_id == Product.id)
        .join(product_categories, Product.id == product_categories.c.product_id)
        .join(Category, product_categories.c.category_id == Category.id)
        .where(
            CartItem.cart_id == cart_id,
            Product.is_deleted == False,
            Category.is_deleted == False,
        )
        .group_by(CartItem.id, Product.id)
    )
    result = await db.execute(query)
    return result.all()


async def create_cart_item(db, data: dict):
    return await BaseRepository.create(
        db=db,
        model=CartItem,
        data=data,
    )


async def update_cart_item(db, item: CartItem, data: dict):
    for key, value in data.items():
        setattr(item, key, value)

    await db.commit()
    await db.refresh(item)
    return item


async def delete_cart_item(db, cart_id: int, product_id: int):
    query = delete(CartItem).where(
        CartItem.cart_id == cart_id,
        CartItem.product_id == product_id,
    )
    await db.execute(query)
    await db.commit()


async def clear_cart_items(db, cart_id: int):
    query = delete(CartItem).where(CartItem.cart_id == cart_id)
    await db.execute(query)
    await db.commit()


async def get_active_product_for_cart(db, product_id: int):
    query = (
        select(Product)
        .join(product_categories, Product.id == product_categories.c.product_id)
        .join(Category, product_categories.c.category_id == Category.id)
        .where(
            Product.id == product_id,
            Product.is_deleted == False,
            Product.is_active == True,
            Category.is_deleted == False,
        )
        .distinct()
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()
