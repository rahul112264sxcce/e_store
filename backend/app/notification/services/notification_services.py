from app.notification.repositories.notification_repositories import (
    create_notification_repository,
    get_unread_notifications_repository,
    mark_notification_read_repository,
    mark_all_notifications_read_repository,
)
from app.notification.schemas.notification_schemas import NotificationType
from app.utils.exceptions import NotFoundException


async def create_notification_service(
    db,
    message: str,
    type: NotificationType,
    reference_id: int | None = None,
):
    return await create_notification_repository(
        db=db,
        message=message,
        type=type,
        reference_id=reference_id,
    )


async def get_all_notifications_service(db):
    notifications = await get_unread_notifications_repository(db=db)
    return {
        "notifications": [
            {
                "id": n.id,
                "message": n.message,
                "type": n.type.value if hasattr(n.type, "value") else n.type,
                "reference_id": n.reference_id,
                "created_at": n.created_at.isoformat() if n.created_at else None,
            }
            for n in notifications
        ],
        "unread_count": len(notifications),
    }


async def mark_notification_read_service(db, notification_id: int):
    updated = await mark_notification_read_repository(db=db, notification_id=notification_id)
    if not updated:
        raise NotFoundException("Notification not found")
    return None


async def mark_all_notifications_read_service(db):
    await mark_all_notifications_read_repository(db=db)
    return None