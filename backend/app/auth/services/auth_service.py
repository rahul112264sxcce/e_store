import secrets
import httpx
from sqlalchemy.exc import IntegrityError
from app.auth.repositories.auth_repository import (
    create_user,
    get_user_by_email,
    get_user_by_id,
    update_profile_image,
    change_user_password
)
from app.upload.services.upload_service import (
    upload_image_service
)
from app.utils.password import (hash_password,verify_password)
from app.utils.exceptions import BadRequestException,InternalServerException,UnauthorizedException
from app.utils.jwt import (
    create_access_token,
    create_refresh_token,
    verify_refresh_token
)
from app.utils.settings import get_settings


async def change_password_service(
    db,
    user_id: int,
    data: dict,
) -> dict:
    user = await get_user_by_id(db=db, user_id=user_id)

    if not user:
        raise BadRequestException("User not found")

    new_hashed = hash_password(data["new_password"])
    await change_user_password(
        db=db,
        user_id=user_id,
        new_hashed_password=new_hashed,
    )

    return {"user_id": user_id}


async def login_service(
    db,
    data: dict
):

    user = await get_user_by_email(
        db=db,
        email=data["email"]
    )

    if not user:
        raise BadRequestException(
            "Invalid credentials"
        )

    is_valid_password = verify_password(
        data["password"],
        user.password
    )

    if not is_valid_password:
        raise BadRequestException(
            "Invalid credentials"
        )

    if not user.is_active:
        raise BadRequestException(
            "Account is inactive"
        )

    access_token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "role": user.role.value
    })

    refresh_token = create_refresh_token({
        "user_id": user.id,
    })

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",

        "user": {
            "id": user.id,
            "role": user.role.value,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "profile_image": user.profile_image,
        }
    }


async def refresh_token_service(
    db,
    refresh_token: str
):

    payload = verify_refresh_token(refresh_token)

    if not payload:
        raise UnauthorizedException(
            "Invalid or expired refresh token"
        )

    user_id = payload.get("user_id")

    if not user_id:
        raise UnauthorizedException(
            "Invalid refresh token"
        )

    user = await get_user_by_id(
        db=db,
        user_id=user_id
    )

    if not user:
        raise UnauthorizedException(
            "User not found"
        )

    access_token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "role": user.role.value
    })

    new_refresh_token = create_refresh_token({
        "user_id": user.id,
    })

    return {
        "access_token": access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer",
    }


def _build_auth_response(user):
    access_token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "role": user.role.value
    })

    refresh_token = create_refresh_token({
        "user_id": user.id,
    })

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "role": user.role.value,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "profile_image": user.profile_image,
        }
    }


async def google_auth_service(
    db,
    id_token: str
):
    settings = get_settings()

    if not settings.oauth_google_client_id:
        raise InternalServerException("Google authentication is not configured")

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": id_token},
        )

    if response.status_code >= 400:
        raise UnauthorizedException("Invalid Google token")

    payload = response.json()

    if payload.get("aud") != settings.oauth_google_client_id:
        raise UnauthorizedException("Invalid Google token audience")

    email = payload.get("email")
    email_verified = str(payload.get("email_verified", "")).lower() == "true"

    if not email or not email_verified:
        raise BadRequestException("Google account email is not verified")

    full_name = (payload.get("name") or "").strip()
    name_parts = full_name.split(" ", 1) if full_name else ["User"]
    first_name = name_parts[0]
    last_name = name_parts[1] if len(name_parts) > 1 else None
    profile_image = payload.get("picture")

    user = await get_user_by_email(db=db, email=email)

    if user:
        if not user.is_active:
            raise BadRequestException("Account is inactive")

        if profile_image and not user.profile_image:
            user.profile_image = profile_image

        await db.commit()
        await db.refresh(user)
    else:
        user = await create_user(
            db=db,
            data={
                "email": email,
                "first_name": first_name,
                "last_name": last_name,
                "password": hash_password(secrets.token_urlsafe(32)),
                "profile_image": profile_image,
            }
        )

    return _build_auth_response(user)


async def complete_registration_service(
    db,
    data: dict
):
    try:
        email = data["email"].strip().lower()

        existing_user = await get_user_by_email(db=db, email=email)
        if existing_user:
            raise BadRequestException("Email already exists")

        user_data = {
            "email": email,
            "first_name": data["first_name"],
            "last_name": data.get("last_name"),
            "password": hash_password(data["password"]),
        }

        user = await create_user(
            db=db,
            data=user_data
        )

        auth_response = _build_auth_response(user)
        return {
            "user_id": user.id,
            **auth_response,
        }

    except IntegrityError:
        await db.rollback()
        raise BadRequestException("Email already exists")

    except BadRequestException:
        raise

    except Exception:
        await db.rollback()
        raise InternalServerException("Something went wrong")


async def upload_profile_image_service(
    db,
    file,
    current_user
):

    try:

        upload_response = await upload_image_service(
            file=file
        )

        image_url = upload_response["image_url"]

        await update_profile_image(
            db=db,
            user_id=current_user.id,
            profile_image=image_url
        )

        return {
            "profile_image": image_url
        }

    except Exception as e:

        print("UPLOAD ERROR =>", str(e))

        await db.rollback()

        raise InternalServerException(
            str(e)
        )
