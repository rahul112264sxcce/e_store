from math import ceil
from app.auth.schemas.auth_schema import UserRole
from app.users.repositories.users_repository import (
    get_active_user_by_id_repository,
    get_users_repository,
    update_user_role_repository,
)
from app.utils.exceptions import (
    BadRequestException,
    ForbiddenException,
    InternalServerException,
    NotFoundException,
)


def _user_to_dict(user):
    return {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "role": user.role.value if hasattr(user.role, "value") else str(user.role),
        "is_active": user.is_active,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
    }


def _role_value(role) -> str:
    return role.value if hasattr(role, "value") else str(role)


def _ensure_role_change_allowed(
    *,
    actor,
    target_user,
    new_role: UserRole,
):
    if actor.id == target_user.id:
        raise BadRequestException("You cannot change your own role")

    if _role_value(actor.role) not in (UserRole.ADMIN.value, UserRole.SUPER_ADMIN.value):
        raise ForbiddenException("Admin access required")

    if new_role == UserRole.SUPER_ADMIN:
        raise ForbiddenException(
            "super_admin role cannot be assigned from the admin panel"
        )

    if _role_value(target_user.role) == UserRole.SUPER_ADMIN.value:
        raise ForbiddenException(
            "super_admin users cannot be changed from the admin panel"
        )

async def get_users_service(
    db,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    role: str | None = None,
):
    try:
        if page < 1:
            raise BadRequestException("Page must be at least 1")
        if limit < 1 or limit > 100:
            raise BadRequestException("Limit must be between 1 and 100")

        if role is not None:
            valid_roles = {r.value for r in UserRole}
            if role not in valid_roles:
                raise BadRequestException(
                    f"Invalid role. Must be one of: {', '.join(valid_roles)}"
                )

        users, total = await get_users_repository(
            db=db,
            page=page,
            limit=limit,
            search=search,
            role=role,
        )
        return {
            "data": [_user_to_dict(user) for user in users],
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
        raise InternalServerException(str(e))

# async def get_users_service(
#     db,
#     page: int = 1,
#     limit: int = 10,
#     search: str | None = None,
# ):
#     try:
#         if page < 1:
#             raise BadRequestException("Page must be at least 1")

#         if limit < 1 or limit > 100:
#             raise BadRequestException("Limit must be between 1 and 100")

#         users, total = await get_users_repository(
#             db=db,
#             page=page,
#             limit=limit,
#             search=search,
#         )

#         return {
#             "data": [_user_to_dict(user) for user in users],
#             "pagination": {
#                 "page": page,
#                 "limit": limit,
#                 "total": total,
#                 "total_pages": ceil(total / limit) if total > 0 else 1,
#             },
#         }

#     except BadRequestException:
#         raise

#     except Exception as e:
#         print("GET USERS ERROR =>", str(e))
#         raise InternalServerException("Something went wrong")


async def update_user_role_service(
    db,
    *,
    target_user_id: int,
    new_role: UserRole,
    actor,
):
    try:
        target_user = await get_active_user_by_id_repository(
            db=db,
            user_id=target_user_id,
        )

        if not target_user:
            raise NotFoundException("User not found")

        _ensure_role_change_allowed(
            actor=actor,
            target_user=target_user,
            new_role=new_role,
        )

        old_role = (
            target_user.role.value
            if hasattr(target_user.role, "value")
            else str(target_user.role)
        )

        if old_role == new_role.value:
            return _user_to_dict(target_user)

        updated_user = await update_user_role_repository(
            db=db,
            user=target_user,
            role=new_role,
        )

        return _user_to_dict(updated_user)

    except (BadRequestException, ForbiddenException, NotFoundException):
        raise

    except Exception as e:
        await db.rollback()
        print("UPDATE USER ROLE ERROR =>", str(e))
        raise InternalServerException("Something went wrong")
