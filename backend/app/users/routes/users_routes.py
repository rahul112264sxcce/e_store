from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.users.controllers.users_controllers import (
    get_users_controller,
    update_user_role_controller,
)
from app.users.schemas.users_schemas import UpdateUserRoleSchema
from app.utils.auth_middleware import require_admin

router = APIRouter(
    prefix="/users",
    tags=["Users"],
)


@router.get("/")
async def get_all(
    db: AsyncSession = Depends(get_db),
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    current_user=Depends(require_admin),
    role: Optional[str] = None,
    
):
    return await get_users_controller(
        db=db,
        page=page,
        limit=limit,
        search=search,
        role=role,
    )


@router.patch("/{user_id}/role")
async def update_role(
    user_id: int,
    request: UpdateUserRoleSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await update_user_role_controller(
        db=db,
        user_id=user_id,
        data=request.model_dump(),
        actor=current_user,
    )
