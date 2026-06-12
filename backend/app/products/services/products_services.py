from math import ceil

from sqlalchemy.exc import IntegrityError

from ...products.repositories.products_repositories import (
    create_product_repository,
    delete_product_repository,
    get_product_by_id_repository,
    get_product_for_update_repository,
    get_products_repository,
    update_product_repository,
)
from ...categories.repositories.categories_repositories import (
    get_categories_by_ids_repository,
)
from ...utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)


def _serialize_categories(categories):
    active_categories = [
        category for category in categories if not category.is_deleted
    ]
    return [
        {"id": category.id, "name": category.name}
        for category in active_categories
    ]


def _product_to_dict(product):
    categories = _serialize_categories(product.categories)
    category_ids = [category["id"] for category in categories]
    category_names = [category["name"] for category in categories]

    return {
        "id": product.id,
        "name": product.name,
        "description": product.description,
        "price": product.price,
        "stock_quantity": product.stock_quantity,
        "category_ids": category_ids,
        "categories": categories,
        "category_name": ", ".join(category_names) if category_names else None,
        "image_url": product.image_url,
        "image_file_id": product.image_file_id,
        "is_active": product.is_active,
        "is_featured": product.is_featured,
        "created_at": product.created_at,
        "updated_at": product.updated_at,
    }


async def _validate_category_ids(db, category_ids: list[int]):
    categories = await get_categories_by_ids_repository(
        db=db,
        category_ids=category_ids,
    )

    if len(categories) != len(category_ids):
        raise BadRequestException("One or more categories not found")

    return categories


async def get_products_service(
    db,
    page: int = 1,
    limit: int = 10,
    search: str = None,
    category_id: int = None,
    is_featured: bool = None,
    is_active: bool = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
):
    try:
        normalized_sort_by = (sort_by or "created_at").strip().lower()
        normalized_sort_order = (sort_order or "desc").strip().lower()

        if normalized_sort_by not in ("created_at", "price"):
            raise BadRequestException("sort_by must be 'created_at' or 'price'")

        if normalized_sort_order not in ("asc", "desc"):
            raise BadRequestException("sort_order must be 'asc' or 'desc'")

        products, total = await get_products_repository(
            db=db,
            page=page,
            limit=limit,
            search=search,
            category_id=category_id,
            is_featured=is_featured,
            is_active=is_active,
            sort_by=normalized_sort_by,
            sort_order=normalized_sort_order,
        )

        return {
            "data": [_product_to_dict(product) for product in products],
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "total_pages": ceil(total / limit) if total > 0 else 1,
            },
        }

    except BadRequestException:
        raise

    except Exception as e:
        print("GET PRODUCTS ERROR =>", str(e))
        raise InternalServerException("Something went wrong while fetching products")


async def get_product_by_id_service(
    db,
    product_id: int,
    is_active: bool = None,
):
    product = await get_product_by_id_repository(
        db=db,
        product_id=product_id,
        is_active=is_active,
    )

    if not product:
        raise NotFoundException("Product not found")

    return _product_to_dict(product)


async def create_product_service(
    db,
    data: dict,
):
    try:
        categories = await _validate_category_ids(db, data["category_ids"])

        product_payload = {
            "name": data["name"].strip(),
            "description": data.get("description"),
            "price": data["price"],
            "stock_quantity": data.get("stock_quantity", 0),
            "image_url": data.get("image_url"),
            "image_file_id": data.get("image_file_id"),
            "is_active": data.get("is_active", True),
            "is_featured": data.get("is_featured", False),
        }

        product = await create_product_repository(
            db=db,
            data=product_payload,
            categories=categories,
        )

        return _product_to_dict(product)

    except IntegrityError as e:
        await db.rollback()
        raise BadRequestException(str(e.orig))

    except (BadRequestException, NotFoundException):
        raise

    except Exception as e:
        await db.rollback()
        print("CREATE PRODUCT ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while creating product"
        )


async def update_product_service(
    db,
    product_id: int,
    data: dict,
):
    try:
        product = await get_product_for_update_repository(
            db=db,
            product_id=product_id,
        )

        if not product:
            raise NotFoundException("Product not found")

        categories = None
        if "category_ids" in data:
            categories = await _validate_category_ids(db, data["category_ids"])

        update_payload = dict(data)
        update_payload.pop("category_ids", None)

        if "name" in update_payload and update_payload["name"] is not None:
            update_payload["name"] = update_payload["name"].strip()

        if "description" in update_payload:
            description = update_payload["description"]
            update_payload["description"] = (
                description.strip() if isinstance(description, str) and description else None
            )

        updated_product = await update_product_repository(
            db=db,
            product=product,
            data=update_payload,
            categories=categories,
        )

        refreshed_product = await get_product_by_id_repository(
            db=db,
            product_id=updated_product.id,
            is_active=None,
        )

        if not refreshed_product:
            return _product_to_dict(updated_product)

        return _product_to_dict(refreshed_product)

    except IntegrityError as e:
        await db.rollback()
        raise BadRequestException(str(e.orig))

    except (BadRequestException, NotFoundException):
        raise

    except Exception as e:
        await db.rollback()
        print("UPDATE PRODUCT ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while updating product"
        )


async def delete_product_service(
    db,
    product_id: int,
):
    try:
        deleted = await delete_product_repository(
            db=db,
            product_id=product_id,
        )

        if not deleted:
            raise NotFoundException("Product is already deleted")

        return {"product_id": product_id}

    except (BadRequestException, NotFoundException):
        raise

    except Exception as e:
        await db.rollback()
        print("DELETE PRODUCT ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while deleting product"
        )
