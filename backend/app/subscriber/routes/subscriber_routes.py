from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.database import get_db
from app.subscriber.schemas.subscriber_schemas import(
    SubscribeSchema,
    UnsubscribeSchema
)
from app.subscriber.controllers.subscriber_controllers import (
    subscribe_controller,
    unsubscribe_controller,
    get_all_subscribers_controller,
)
from app.utils.auth_middleware import require_admin

router = APIRouter(
    prefix="/subscribers",
    tags=["Subscribers"]
)


@router.post("/subscribe")
async def subscribe(
    request: SubscribeSchema,
    db: AsyncSession = Depends(get_db),
):
    return await subscribe_controller(
        db=db,
        data=request.model_dump()
    )


@router.post("/unsubscribe")
async def unsubscribe(
    request: UnsubscribeSchema,
    db: AsyncSession = Depends(get_db),
):
    return await unsubscribe_controller(
        db=db,
        data=request.model_dump()
    )


@router.get("/")
async def get_all_subscribers(
    db: AsyncSession = Depends(get_db),
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    status: Optional[str] = None,
    current_user=Depends(require_admin),
):
    return await get_all_subscribers_controller(
        db=db,
        page=page,
        limit=limit,
        search=search,
        status=status,
    )