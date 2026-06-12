from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.notification.controllers.notification_controllers import (
    get_all_notifications_controller,
    mark_notification_read_controller,
    mark_all_notifications_read_controller,
)
from app.utils.auth_middleware import require_admin

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)


@router.get("/")
async def get_all_notifications(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await get_all_notifications_controller(db=db)


@router.put("/read-all")
async def mark_all_notifications_read(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await mark_all_notifications_read_controller(db=db)


@router.put("/{notification_id}/read")
async def mark_notification_read(
    notification_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await mark_notification_read_controller(
        db=db,
        notification_id=notification_id,
    )