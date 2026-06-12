from sqlalchemy import select, update
from app.auth.models.user_model import User
from app.utils.base_repository import BaseRepository

async def change_user_password(
    db,
    user_id: int,
    new_hashed_password: str,
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        return None

    user.password = new_hashed_password
    await db.commit()
    await db.refresh(user)
    return user

async def get_user_by_email(
    db,
    email: str
):
    return await BaseRepository.get_one_by_field(
        db=db,
        model=User,
        field=User.email,
        value=email
    )

async def get_user_by_id(
    db,
    user_id: int
):
    return await BaseRepository.get_one_by_field(
        db=db,
        model=User,
        field=User.id,
        value=user_id
    )

async def create_user(
    db,
    data: dict
):
    return await BaseRepository.create(
        db=db,
        model=User,
        data=data
    )

async def update_profile_image(
    db,
    user_id: int,
    profile_image: str
):
    query = (
        update(User)
        .where(User.id == user_id)
        .values(
            profile_image=profile_image
        )
    )

    await db.execute(query)

    await db.commit()