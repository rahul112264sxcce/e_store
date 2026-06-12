from math import ceil

from sqlalchemy.exc import IntegrityError

from app.subscriber.repositories.subscriber_repositories import (
    get_subscriber_by_email_repository,
    create_subscriber_repository,
    update_subscriber_repository,
    get_all_subscribers_repository,
)

from app.utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)


def _subscriber_to_dict(subscriber):
    return {
        "id": subscriber.id,
        "email": subscriber.email,
        "is_subscribed": subscriber.is_subscribed,
        "created_at": subscriber.created_at,
        "updated_at": subscriber.updated_at,
    }


async def subscribe_service(db, data: dict):
    try:
        existing = await get_subscriber_by_email_repository(
            db=db,
            email=data["email"],
        )
        if existing:
            if existing.is_subscribed:
                raise BadRequestException("Email is already subscribed")
            subscriber = await update_subscriber_repository(
                db=db,
                subscriber=existing,
                data={"is_subscribed": True},
            )
            return _subscriber_to_dict(subscriber)

        subscriber = await create_subscriber_repository(
            db=db,
            data={"email": data["email"], "is_subscribed": True},
        )
        return _subscriber_to_dict(subscriber)

    except (BadRequestException, NotFoundException):
        raise
    except IntegrityError as e:
        await db.rollback()
        raise BadRequestException(str(e.orig))
    except Exception as e:
        await db.rollback()
        print("SUBSCRIBE ERROR =>", str(e))
        raise InternalServerException("Something went wrong while subscribing")


async def unsubscribe_service(db, data: dict):
    try:
        subscriber = await get_subscriber_by_email_repository(
            db=db,
            email=data["email"],
        )
        if not subscriber:
            raise NotFoundException("Email not found")
        if not subscriber.is_subscribed:
            raise BadRequestException("Email is already unsubscribed")

        subscriber = await update_subscriber_repository(
            db=db,
            subscriber=subscriber,
            data={"is_subscribed": False},
        )
        return _subscriber_to_dict(subscriber)

    except (BadRequestException, NotFoundException):
        raise
    except Exception as e:
        await db.rollback()
        print("UNSUBSCRIBE ERROR =>", str(e))
        raise InternalServerException("Something went wrong while unsubscribing")


async def get_all_subscribers_service(
    db,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    status: str | None = None,
):
    try:
        if page < 1:
            raise BadRequestException("Page must be at least 1")

        if limit < 1 or limit > 100:
            raise BadRequestException("Limit must be between 1 and 100")

        if status and status not in ("all", "subscribed", "unsubscribed"):
            raise BadRequestException(
                "Status must be one of: all, subscribed, unsubscribed"
            )

        subscribers, total = await get_all_subscribers_repository(
            db=db,
            page=page,
            limit=limit,
            search=search,
            status=status if status != "all" else None,
        )

        return {
            "data": [_subscriber_to_dict(s) for s in subscribers],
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
        print("GET SUBSCRIBERS ERROR =>", str(e))
        raise InternalServerException("Something went wrong while fetching subscribers")