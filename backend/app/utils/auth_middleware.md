import jwt
import os

from fastapi import Depends

from fastapi.security import (
    OAuth2PasswordBearer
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
    UnauthorizedException
)


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)

SECRET_KEY = os.getenv("JWT_SECRET")

ALGORITHM = "HS256"


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
):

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




# import jwt
# import os

# from fastapi import Depends, HTTPException
# from fastapi.security import OAuth2PasswordBearer
# from sqlalchemy.ext.asyncio import AsyncSession

# from app.auth.repositories.auth_repository import (
#     get_user_by_email
# )
# from app.database.database import get_db

# oauth2_scheme = OAuth2PasswordBearer(
#     tokenUrl="/auth/login",
#     refreshUrl="/auth/refresh"
# )

# SECRET_KEY = os.getenv("JWT_SECRET")
# ALGORITHM = "HS256"


# async def get_current_user(
#     token: str = Depends(oauth2_scheme),
#     db: AsyncSession = Depends(get_db)
# ):

#     try:

#         payload = jwt.decode(
#             token,
#             SECRET_KEY,
#             algorithms=[ALGORITHM]
#         )

#         email = payload.get("email")

#         if email is None:
#             raise HTTPException(
#                 status_code=401,
#                 detail="Invalid token"
#             )

#         user = await get_user_by_email(
#             db=db,
#             email=email
#         )

#         if not user:
#             raise HTTPException(
#                 status_code=401,
#                 detail="User not found"
#             )

#         return user

#     except jwt.InvalidTokenError:

#         raise HTTPException(
#             status_code=401,
#             detail="Invalid token"
#         )