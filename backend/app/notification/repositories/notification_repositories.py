from sqlalchemy import select, update

from app.notification.models.notification_models import Notification
from app.notification.schemas.notification_schemas import NotificationType


async def create_notification_repository(
    db,
    message: str,
    type: NotificationType,
    reference_id: int | None = None,
):
    notification = Notification(
        message=message,
        type=type,
        reference_id=reference_id,
    )
    db.add(notification)
    await db.commit()
    await db.refresh(notification)
    return notification


async def get_unread_notifications_repository(db):
    query = (
        select(Notification)
        .where(Notification.is_read == False)
        .order_by(Notification.created_at.desc())
    )
    result = await db.execute(query)
    return result.scalars().all()


async def mark_notification_read_repository(db, notification_id: int):
    query = (
        update(Notification)
        .where(Notification.id == notification_id)
        .values(is_read=True)
    )
    result = await db.execute(query)
    await db.commit()
    return result.rowcount > 0


async def mark_all_notifications_read_repository(db):
    query = (
        update(Notification)
        .where(Notification.is_read == False)
        .values(is_read=True)
    )
    await db.execute(query)
    await db.commit()