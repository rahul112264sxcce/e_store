from datetime import datetime

from sqlalchemy import exists, func, select, update
from sqlalchemy.orm import selectinload

from ...categories.models.categories_models import Category
from ...products.models.products_models import Product, product_categories


def _active_categories_loader():
    return selectinload(Product.categories)


async def get_products_repository(
    db,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    category_id: int | None = None,
    is_featured: bool | None = None,
    is_active: bool | None = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
):
    query = (
        select(Product)
        .where(Product.is_deleted == False)
        .options(_active_categories_loader())
    )
    count_query = select(func.count(Product.id)).where(Product.is_deleted == False)

    if is_active is not None:
        query = query.where(Product.is_active == is_active)
        count_query = count_query.where(Product.is_active == is_active)

    if search:
        search_pattern = f"%{search}%"
        query = query.where(Product.name.ilike(search_pattern))
        count_query = count_query.where(Product.name.ilike(search_pattern))

    if category_id is not None:
        category_filter = exists().where(
            product_categories.c.product_id == Product.id,
            product_categories.c.category_id == category_id,
        )
        query = query.where(category_filter)
        count_query = count_query.where(category_filter)

    if is_featured is not None:
        query = query.where(Product.is_featured == is_featured)
        count_query = count_query.where(Product.is_featured == is_featured)

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * limit
    sort_columns = {
        "created_at": Product.created_at,
        "price": Product.price,
    }
    sort_column = sort_columns.get(sort_by, Product.created_at)

    if sort_order == "asc":
        query = query.order_by(sort_column.asc(), Product.id.asc())
    else:
        query = query.order_by(sort_column.desc(), Product.id.desc())

    query = query.offset(offset).limit(limit)

    result = await db.execute(query)
    return result.scalars().unique().all(), total


async def get_product_by_id_repository(
    db,
    product_id: int,
    is_active: bool | None = None,
):
    query = (
        select(Product)
        .where(
            Product.id == product_id,
            Product.is_deleted == False,
        )
        .options(_active_categories_loader())
    )

    if is_active is not None:
        query = query.where(Product.is_active == is_active)

    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_product_for_update_repository(
    db,
    product_id: int,
):
    query = (
        select(Product)
        .where(
            Product.id == product_id,
            Product.is_deleted == False,
        )
        .options(selectinload(Product.categories))
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def update_product_repository(
    db,
    product,
    data: dict,
    categories: list[Category] | None = None,
):
    for key, value in data.items():
        setattr(product, key, value)

    if categories is not None:
        product.categories = categories

    await db.commit()
    await db.refresh(product)
    if categories is not None:
        await db.refresh(product, ["categories"])

    return product


async def create_product_repository(
    db,
    data: dict,
    categories: list[Category],
):
    product = Product(
        name=data["name"],
        description=data.get("description"),
        price=data["price"],
        stock_quantity=data.get("stock_quantity", 0),
        image_url=data.get("image_url"),
        image_file_id=data.get("image_file_id"),
        is_active=data.get("is_active", True),
        is_featured=data.get("is_featured", False),
    )
    product.categories = categories

    db.add(product)
    await db.commit()
    await db.refresh(product)
    await db.refresh(product, ["categories"])

    return product


async def decrement_stock_repository(db, product_id: int, quantity: int) -> bool:
    result = await db.execute(
        update(Product)
        .where(
            Product.id == product_id,
            Product.is_deleted == False,
            Product.stock_quantity >= quantity,
        )
        .values(stock_quantity=Product.stock_quantity - quantity)
    )
    return result.rowcount > 0


async def increment_stock_repository(db, product_id: int, quantity: int) -> None:
    await db.execute(
        update(Product)
        .where(
            Product.id == product_id,
            Product.is_deleted == False,
        )
        .values(stock_quantity=Product.stock_quantity + quantity)
    )


async def delete_product_repository(
    db,
    product_id: int,
):
    query = (
        update(Product)
        .where(
            Product.id == product_id,
            Product.is_deleted == False,
        )
        .values(
            is_deleted=True,
            deleted_at=datetime.utcnow(),
        )
    )

    result = await db.execute(query)
    await db.commit()
    return result.rowcount > 0
