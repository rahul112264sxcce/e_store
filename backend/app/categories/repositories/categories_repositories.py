from sqlalchemy import select, func, update
from sqlalchemy.orm import aliased
from datetime import datetime

from ...categories.models.categories_models import Category
from ...products.models.products_models import Product, product_categories

async def update_category_repository(
    db,
    category,
    data: dict
):
    for key, value in data.items():
        setattr(category, key, value)

    await db.commit()
    await db.refresh(category)

    return category


async def get_category_by_id_repository(
    db,
    category_id: int
):
    query = select(Category).where(Category.id == category_id, Category.is_deleted == False)
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_categories_by_ids_repository(
    db,
    category_ids: list[int],
):
    if not category_ids:
        return []

    query = select(Category).where(
        Category.id.in_(category_ids),
        Category.is_deleted == False,
    )
    result = await db.execute(query)
    return result.scalars().all()


async def get_category_by_name_and_parent_repository(
    db,
    name: str,
    parent_id: int | None,
):
    query = select(Category).where(
        Category.is_deleted == False,
        func.lower(Category.name) == name.strip().lower(),
    )

    if parent_id is None:
        query = query.where(Category.parent_id.is_(None))
    else:
        query = query.where(Category.parent_id == parent_id)

    result = await db.execute(query)
    return result.scalar_one_or_none()


async def soft_delete_category_repository(
    db,
    category_id: int
):
    # Load root category (only not-deleted)
    root_query = select(Category).where(Category.id == category_id, Category.is_deleted == False)
    root_result = await db.execute(root_query)
    root = root_result.scalar_one_or_none()

    if not root:
        return None

    # Collect descendant ids using iterative queries
    ids_to_delete = [root.id]
    queue = [root.id]

    while queue:
        q = select(Category.id).where(Category.parent_id.in_(queue), Category.is_deleted == False)
        res = await db.execute(q)
        child_ids = [r for r, in res.fetchall()]

        # Remove already seen ids
        child_ids = [cid for cid in child_ids if cid not in ids_to_delete]

        if not child_ids:
            break

        ids_to_delete.extend(child_ids)
        queue = child_ids

    # Mark all collected ids as deleted
    stmt = update(Category).where(Category.id.in_(ids_to_delete)).values(is_deleted=True, deleted_at=datetime.utcnow())
    await db.execute(stmt)

    product_ids_result = await db.execute(
        select(product_categories.c.product_id)
        .where(product_categories.c.category_id.in_(ids_to_delete))
        .distinct()
    )
    product_ids = [product_id for product_id, in product_ids_result.fetchall()]

    if product_ids:
        product_stmt = (
            update(Product)
            .where(
                Product.id.in_(product_ids),
                Product.is_deleted == False,
            )
            .values(
                is_deleted=True,
                deleted_at=datetime.utcnow(),
            )
        )
        await db.execute(product_stmt)
    await db.commit()

    return ids_to_delete

async def get_categories_repository(
    db,
    page: int = 1,
    limit: int = 10,
    search: str = None,
    parent_id: int = None,
    top_level_only: bool = False,
    subcategories_only: bool = False,
):
    ParentCategory = aliased(Category)
    ChildCategory = aliased(Category)

    children_count = (
        select(func.count(ChildCategory.id))
        .where(
            ChildCategory.parent_id == Category.id,
            ChildCategory.is_deleted == False,
        )
        .correlate(Category)
        .scalar_subquery()
    )

    query = (
        select(
            Category,
            ParentCategory.name.label("parent_name"),
            children_count.label("children_count"),
        )
        .outerjoin(ParentCategory, Category.parent_id == ParentCategory.id)
        .where(Category.is_deleted == False)
    )

    count_query = select(func.count(Category.id)).where(Category.is_deleted == False)

    if search:
        query = query.where(
            Category.name.ilike(f"%{search}%")
        )
        count_query = count_query.where(
            Category.name.ilike(f"%{search}%")
        )

    if parent_id is not None:
        query = query.where(
            Category.parent_id == parent_id
        )

        count_query = count_query.where(
            Category.parent_id == parent_id
        )
    elif top_level_only:
        query = query.where(Category.parent_id.is_(None))
        count_query = count_query.where(Category.parent_id.is_(None))
    elif subcategories_only:
        query = query.where(Category.parent_id.isnot(None))
        count_query = count_query.where(Category.parent_id.isnot(None))

    total_result = await db.execute(count_query)
    total = total_result.scalar()

    offset = (page - 1) * limit

    query = query.order_by(Category.name.asc()).offset(offset).limit(limit)

    result = await db.execute(query)

    categories = result.all()

    return categories, total


async def category_has_children_repository(
    db,
    category_id: int,
) -> bool:
    query = select(func.count(Category.id)).where(
        Category.parent_id == category_id,
        Category.is_deleted == False,
    )
    result = await db.execute(query)
    return bool(result.scalar())
# async def get_categories_repository(
#     db,
#     page: int,
#     limit: int,
#     search: str = None,
#     is_active: bool = None,
#     parent_id: int = None
# ):
#     query = select(Category)

#     if search:
#         query = query.where(Category.name.ilike(f"%{search}%"))

#     if is_active is not None:
#         query = query.where(Category.is_active == is_active)

#     if parent_id is not None:
#         query = query.where(Category.parent_id == parent_id)

#     offset = (page - 1) * limit

#     query = (
#         query.order_by(Category.name)
#         .offset(offset)
#         .limit(limit)
#     )

#     result = await db.execute(query)

#     return result.scalars().all()


async def create_category_repository(
    db,
    data: dict
):
    # category = Category(
    #     name=data["name"],
    #     slug=data["slug"],
    #     description=data.get("description"),
    #     image_url=data.get("image_url"),
    #     image_file_id=data.get("image_file_id"),
    #     parent_id=data.get("parent_id"),
    #     is_active=data.get("is_active", True),
    #     sort_order=data.get("sort_order", 0),
    # )
    category = Category(
        name=data["name"],
        description=data.get("description"),
        image_url=data.get("image_url"),
        image_file_id=data.get("image_file_id"),
        parent_id=data.get("parent_id"),
    )

    db.add(category)
    await db.commit()
    await db.refresh(category)

    return category
