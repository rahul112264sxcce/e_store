from datetime import datetime, timedelta, timezone
from fastapi import Depends
import jwt
import os

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from app.utils.exceptions import UnauthorizedException


SECRET_KEY = os.getenv("JWT_SECRET")
ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

security = HTTPBearer()


def create_access_token(data: dict):

    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({
        "exp": expire,
        "type": "access"
    })

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def create_refresh_token(data: dict):

    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        days=REFRESH_TOKEN_EXPIRE_DAYS
    )

    to_encode.update({
        "exp": expire,
        "type": "refresh"
    })

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def verify_token(token: str):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        return payload

    except jwt.ExpiredSignatureError:
        return None

    except jwt.DecodeError:
        return None

    except jwt.InvalidTokenError:
        return None


def verify_refresh_token(token: str):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        if payload.get("type") != "refresh":
            return None

        return payload

    except jwt.InvalidTokenError:
        return None


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    if not credentials:

        raise UnauthorizedException(
            "Authentication required"
        )

    token = credentials.credentials

    payload = verify_token(token)

    if not payload:

        raise UnauthorizedException(
            "Invalid or expired token"
        )

    if payload.get("type") != "access":

        raise UnauthorizedException(
            "Invalid token type"
        )

    return payload

# from datetime import datetime, timedelta, timezone
# from fastapi import Depends
# import jwt
# import os
# from fastapi.security import (
#     HTTPBearer,
#     HTTPAuthorizationCredentials
# )
# from app.utils.exceptions import UnauthorizedException

# SECRET_KEY = os.getenv("JWT_SECRET")
# ALGORITHM = "HS256"

# ACCESS_TOKEN_EXPIRE_MINUTES = 30
# REFRESH_TOKEN_EXPIRE_DAYS = 7

# security = HTTPBearer()


# def create_access_token(data: dict):

#     to_encode = data.copy()

#     expire = datetime.now(timezone.utc) + timedelta(
#         minutes=ACCESS_TOKEN_EXPIRE_MINUTES
#     )

#     to_encode.update({
#         "exp": expire,
#         "type": "access"
#     })

#     encoded_jwt = jwt.encode(
#         to_encode,
#         SECRET_KEY,
#         algorithm=ALGORITHM
#     )

#     return encoded_jwt


# def create_refresh_token(data: dict):

#     to_encode = data.copy()

#     expire = datetime.now(timezone.utc) + timedelta(
#         days=REFRESH_TOKEN_EXPIRE_DAYS
#     )

#     to_encode.update({
#         "exp": expire,
#         "type": "refresh"
#     })

#     encoded_jwt = jwt.encode(
#         to_encode,
#         SECRET_KEY,
#         algorithm=ALGORITHM
#     )

#     return encoded_jwt


# def verify_token(token: str):

#     try:

#         payload = jwt.decode(
#             token,
#             SECRET_KEY,
#             algorithms=[ALGORITHM]
#         )

#         return payload

#     except jwt.ExpiredSignatureError:

#         return None

#     except jwt.InvalidTokenError:

#         return None

# async def get_current_user(
#     credentials: HTTPAuthorizationCredentials = Depends(security)
# ):

#     token = credentials.credentials

#     payload = verify_token(token)

#     if not payload:

#         raise UnauthorizedException(
#             "Invalid or expired token"
#         )

#     if payload.get("type") != "access":

#         raise UnauthorizedException(
#             "Invalid token type"
#         )

#     return payload


