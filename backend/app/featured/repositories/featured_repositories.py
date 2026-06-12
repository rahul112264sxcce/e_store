from sqlalchemy import func, select

from ...featured.models.featured_models import FeaturedBanner


async def create_featured_repository(db, data: dict):
    featured_banner = FeaturedBanner(
        image_url=data["image_url"],
        redirect_url=data.get("redirect_url"),
        is_active=data.get("is_active", True),
    )

    db.add(featured_banner)
    await db.commit()
    await db.refresh(featured_banner)

    return featured_banner


async def get_featured_banners_repository(
    db,
    page: int = 1,
    limit: int = 10,
    is_active: bool | None = True,
):
    query = select(FeaturedBanner)
    count_query = select(func.count(FeaturedBanner.id))

    if is_active is not None:
        query = query.where(FeaturedBanner.is_active == is_active)
        count_query = count_query.where(FeaturedBanner.is_active == is_active)

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * limit
    query = (
        query.order_by(FeaturedBanner.created_at.desc())
        .offset(offset)
        .limit(limit)
    )

    result = await db.execute(query)
    return result.scalars().all(), total


async def get_featured_banner_by_id_repository(db, banner_id: int):
    query = select(FeaturedBanner).where(FeaturedBanner.id == banner_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def update_featured_repository(db, banner, data: dict):
    for key, value in data.items():
        setattr(banner, key, value)

    await db.commit()
    await db.refresh(banner)

    return banner


async def delete_featured_repository(db, banner_id: int):
    banner = await get_featured_banner_by_id_repository(db, banner_id)

    if not banner:
        return False

    await db.delete(banner)
    await db.commit()
    return True
