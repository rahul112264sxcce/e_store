from sqlalchemy import func, select
from app.subscriber.models.subscriber_models import Subscriber


async def get_subscriber_by_email_repository(db, email: str):
    query = select(Subscriber).where(Subscriber.email == email)
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def create_subscriber_repository(db, data: dict):
    subscriber = Subscriber(
        email=data["email"],
        is_subscribed=True,
    )
    db.add(subscriber)
    await db.commit()
    await db.refresh(subscriber)
    return subscriber


async def update_subscriber_repository(db, subscriber, data: dict):
    for key, value in data.items():
        setattr(subscriber, key, value)
    await db.commit()
    await db.refresh(subscriber)
    return subscriber


async def get_all_subscribers_repository(
    db,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    status: str | None = None,
):
    query = select(Subscriber)
    count_query = select(func.count(Subscriber.id))

    if status == "subscribed":
        query = query.where(Subscriber.is_subscribed == True)
        count_query = count_query.where(Subscriber.is_subscribed == True)
    elif status == "unsubscribed":
        query = query.where(Subscriber.is_subscribed == False)
        count_query = count_query.where(Subscriber.is_subscribed == False)

    if search:
        search_filter = Subscriber.email.ilike(f"%{search}%")
        query = query.where(search_filter)
        count_query = count_query.where(search_filter)

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * limit
    query = (
        query.order_by(Subscriber.id.asc())
        .offset(offset)
        .limit(limit)
    )

    result = await db.execute(query)
    subscribers = result.scalars().all()

    return subscribers, total