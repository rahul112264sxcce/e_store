from datetime import datetime
from app.auth.schemas.auth_schema import UserRole
from sqlalchemy import func, or_, select, update
from app.auth.models.user_model import User


async def get_users_repository(
    db,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    role: str | None = None,
):
    base_filter = User.deleted_at.is_(None)

    query = select(User).where(base_filter)
    count_query = select(func.count(User.id)).where(base_filter)

    if search:
        search_filter = or_(
            User.email.ilike(f"%{search}%"),
            User.first_name.ilike(f"%{search}%"),
            User.last_name.ilike(f"%{search}%"),
        )
        query = query.where(search_filter)
        count_query = count_query.where(search_filter)

    if role:
        query = query.where(User.role == UserRole(role))
        count_query = count_query.where(User.role == UserRole(role))

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * limit
    query = (
        query.order_by(User.created_at.desc())
        .offset(offset)
        .limit(limit)
    )

    result = await db.execute(query)
    users = result.scalars().all()
    return users, total

# async def get_users_repository(
#     db,
#     page: int = 1,
#     limit: int = 10,
#     search: str | None = None,
# ):
#     query = select(User).where(User.deleted_at.is_(None))
#     count_query = select(func.count(User.id)).where(User.deleted_at.is_(None))

#     if search:
#         search_filter = or_(
#             User.email.ilike(f"%{search}%"),
#             User.first_name.ilike(f"%{search}%"),
#             User.last_name.ilike(f"%{search}%"),
#         )
#         query = query.where(search_filter)
#         count_query = count_query.where(search_filter)

#     total_result = await db.execute(count_query)
#     total = total_result.scalar() or 0

#     offset = (page - 1) * limit
#     query = (
#         query.order_by(User.created_at.desc())
#         .offset(offset)
#         .limit(limit)
#     )

#     result = await db.execute(query)
#     users = result.scalars().all()

#     return users, total


async def get_active_user_by_id_repository(
    db,
    user_id: int,
):
    query = select(User).where(
        User.id == user_id,
        User.deleted_at.is_(None),
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def update_user_role_repository(
    db,
    user: User,
    role,
):
    user.role = role
    user.updated_at = datetime.utcnow()

    await db.commit()
    await db.refresh(user)

    return user
