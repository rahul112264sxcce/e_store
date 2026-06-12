from app.utils.api_response import success_response
from app.subscriber.services.subscriber_services import (
    subscribe_service,
    unsubscribe_service,
    get_all_subscribers_service,
)


async def subscribe_controller(db, data: dict):
    response = await subscribe_service(db=db, data=data)
    return success_response(
        message="Subscribed successfully",
        data=response,
        status_code=201,
    )


async def unsubscribe_controller(db, data: dict):
    response = await unsubscribe_service(db=db, data=data)
    return success_response(
        message="Unsubscribed successfully",
        data=response,
        status_code=200,
    )


async def get_all_subscribers_controller(
    db,
    page: int,
    limit: int,
    search: str | None,
    status: str | None,
):
    response = await get_all_subscribers_service(
        db=db,
        page=page,
        limit=limit,
        search=search,
        status=status,
    )
    return success_response(
        message="Subscribers fetched successfully",
        data=response,
        status_code=200,
    )