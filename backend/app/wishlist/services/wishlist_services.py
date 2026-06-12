from sqlalchemy.exc import IntegrityError

from app.products.repositories.products_repositories import get_product_by_id_repository
from app.utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)
from app.wishlist.repositories.wishlist_repositories import (
    create_wishlist_repository,
    delete_wishlist_by_user_and_product_repository,
    get_wishlist_by_user_and_product_repository,
    get_wishlists_by_user_id_repository,
)


def _decimal_to_float(value) -> float:
    if value is None:
        return 0.0
    return float(value)


def _wishlist_item_to_dict(wishlist, product, category_name: str) -> dict:
    return {
        "id": wishlist.id,
        "user_id": wishlist.user_id,
        "product_id": wishlist.product_id,
        "created_at": wishlist.created_at,
        "name": product.name,
        "description": product.description,
        "price": _decimal_to_float(product.price),
        "stock_quantity": product.stock_quantity,
        "image_url": product.image_url,
        "category_name": category_name,
        "is_active": product.is_active,
        "is_featured": product.is_featured,
    }


async def get_wishlist_service(db, user_id: int):
    rows = await get_wishlists_by_user_id_repository(db, user_id)
    items = [
        _wishlist_item_to_dict(wishlist, product, category_name)
        for wishlist, product, category_name in rows
    ]
    return {"items": items}


async def create_wishlist_service(
    db,
    user_id: int,
    data: dict,
):
    try:
        product = await get_product_by_id_repository(
            db=db,
            product_id=data["product_id"],
        )

        if not product:
            raise NotFoundException("Product not found")

        existing_wishlist = await get_wishlist_by_user_and_product_repository(
            db=db,
            user_id=user_id,
            product_id=data["product_id"],
        )

        if existing_wishlist:
            raise BadRequestException("Product already exists in wishlist")

        wishlist = await create_wishlist_repository(
            db=db,
            data={
                "user_id": user_id,
                "product_id": data["product_id"],
            },
        )

        return {
            "id": wishlist.id,
            "user_id": wishlist.user_id,
            "product_id": wishlist.product_id,
        }

    except IntegrityError:
        await db.rollback()
        raise BadRequestException("Product already exists in wishlist")

    except (BadRequestException, NotFoundException):
        raise

    except Exception:
        await db.rollback()
        raise InternalServerException(
            "Something went wrong while creating wishlist"
        )


async def delete_wishlist_service(db, user_id: int, product_id: int):
    try:
        await delete_wishlist_by_user_and_product_repository(
            db=db,
            user_id=user_id,
            product_id=product_id,
        )

        return {"product_id": product_id}

    except (BadRequestException, NotFoundException):
        raise

    except Exception:
        await db.rollback()
        raise InternalServerException(
            "Something went wrong while removing from wishlist"
        )
