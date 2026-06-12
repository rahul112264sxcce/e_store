from app.utils.api_response import success_response
from app.notification.services.notification_services import (
    get_all_notifications_service,
    mark_notification_read_service,
    mark_all_notifications_read_service,
)


async def get_all_notifications_controller(db):
    response = await get_all_notifications_service(db=db)
    return success_response(
        message="Notifications fetched successfully",
        data=response,
        status_code=200,
    )


async def mark_notification_read_controller(db, notification_id: int):
    await mark_notification_read_service(db=db, notification_id=notification_id)
    return success_response(
        message="Notification marked as read",
        data=None,
        status_code=200,
    )


async def mark_all_notifications_read_controller(db):
    await mark_all_notifications_read_service(db=db)
    return success_response(
        message="All notifications marked as read",
        data=None,
        status_code=200,
    )