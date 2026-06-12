from app.users.services.users_services import (
    get_users_service,
    update_user_role_service,
)
from app.utils.api_response import success_response


async def get_users_controller(
    db,
    page: int,
    limit: int,
    search: str | None,
    role: str | None,
):
    response = await get_users_service(
        db=db,
        page=page,
        limit=limit,
        search=search,
        role=role,
    )

    return success_response(
        message="Users fetched successfully",
        data=response,
        status_code=200,
    )


async def update_user_role_controller(
    db,
    user_id: int,
    data: dict,
    actor,
):
    response = await update_user_role_service(
        db=db,
        target_user_id=user_id,
        new_role=data["role"],
        actor=actor,
    )

    return success_response(
        message="User role updated successfully",
        data=response,
        status_code=200,
    )
