import jwt
import os
from fastapi import Depends
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)
from sqlalchemy.ext.asyncio import (
    AsyncSession
)
from app.auth.repositories.auth_repository import (
    get_user_by_email
)
from app.database.database import (
    get_db
)
from app.utils.exceptions import (
    UnauthorizedException,
    ForbiddenException
)
from app.auth.schemas.auth_schema import UserRole
security = HTTPBearer()

SECRET_KEY = os.getenv("JWT_SECRET")

ALGORITHM = "HS256"

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):

    token = credentials.credentials

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        email = payload.get("email")

        token_type = payload.get("type")

        if token_type != "access":

            raise UnauthorizedException(
                "Invalid token type"
            )

        if email is None:

            raise UnauthorizedException(
                "Invalid token"
            )

        user = await get_user_by_email(
            db=db,
            email=email
        )

        if not user:

            raise UnauthorizedException(
                "User not found"
            )

        return user

    except jwt.InvalidTokenError:

        raise UnauthorizedException(
            "Invalid token"  
        )


async def require_admin(
    current_user=Depends(get_current_user)
):

    if current_user.role not in (
        UserRole.ADMIN,
        UserRole.SUPER_ADMIN
    ):
        raise ForbiddenException(
            "Admin access required"
        )

    return current_user


async def require_delivery_agent(
    current_user=Depends(get_current_user)
):
    if current_user.role != UserRole.DELIVERY_AGENT:
        raise ForbiddenException(
            "Delivery agent access required"
        )

    return current_user


async def require_admin_or_delivery_agent(
    current_user=Depends(get_current_user)
):
    if current_user.role not in (
        UserRole.ADMIN,
        UserRole.SUPER_ADMIN,
        UserRole.DELIVERY_AGENT,
    ):
        raise ForbiddenException(
            "Staff access required"
        )

    return current_user
