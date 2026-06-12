from sqlalchemy import delete, func, select

from app.categories.models.categories_models import Category
from app.products.models.products_models import Product, product_categories
from app.wishlist.models.wishlist_models import Wishlist


async def get_wishlists_by_user_id_repository(db, user_id: int):
    query = (
        select(
            Wishlist,
            Product,
            func.group_concat(Category.name.distinct()).label("category_name"),
        )
        .join(Product, Wishlist.product_id == Product.id)
        .join(product_categories, Product.id == product_categories.c.product_id)
        .join(Category, product_categories.c.category_id == Category.id)
        .where(
            Wishlist.user_id == user_id,
            Product.is_deleted == False,
            Category.is_deleted == False,
        )
        .group_by(Wishlist.id, Product.id)
        .order_by(Wishlist.created_at.desc())
    )
    result = await db.execute(query)
    return result.all()


async def get_wishlist_by_user_and_product_repository(
    db,
    user_id: int,
    product_id: int,
):
    query = select(Wishlist).where(
        Wishlist.user_id == user_id,
        Wishlist.product_id == product_id,
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def create_wishlist_repository(
    db,
    data: dict,
):
    wishlist = Wishlist(
        user_id=data["user_id"],
        product_id=data["product_id"],
    )

    db.add(wishlist)

    await db.commit()
    await db.refresh(wishlist)

    return wishlist


async def delete_wishlist_by_user_and_product_repository(
    db,
    user_id: int,
    product_id: int,
):
    query = delete(Wishlist).where(
        Wishlist.user_id == user_id,
        Wishlist.product_id == product_id,
    )
    result = await db.execute(query)
    await db.commit()
    return result.rowcount > 0
