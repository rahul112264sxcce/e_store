from app.auth.services.auth_service import (
    complete_registration_service,
    google_auth_service,
    login_service,
    refresh_token_service,
    upload_profile_image_service,
    change_password_service
)

from app.utils.api_response import (
    success_response
)

async def change_password_controller(
    db,
    user_id: int,
    data: dict
) -> dict:
    response = await change_password_service(
        db=db,
        user_id=user_id,
        data=data
    )
    return success_response(
        message="Password changed successfully",
        data=response,
        status_code=200
    )

async def complete_registration_controller(
    db,
    data: dict
):
    response = await complete_registration_service(
        db=db,
        data=data
    )

    return success_response(
        message="Registration successful",
        data=response,
        status_code=201
    )


async def login_controller(
    db,
    data: dict
):

    response = await login_service(
        db=db,
        data=data
    )

    return success_response(
        message="Login Successful",
        data=response,
        status_code=200
    )


async def google_auth_controller(
    db,
    id_token: str
):
    response = await google_auth_service(
        db=db,
        id_token=id_token
    )

    return success_response(
        message="Google login successful",
        data=response,
        status_code=200
    )


async def refresh_token_controller(
    db,
    refresh_token: str
):

    response = await refresh_token_service(
        db=db,
        refresh_token=refresh_token
    )

    return success_response(
        message="Token refreshed successfully",
        data=response,
        status_code=200
    )


async def upload_profile_image_controller(
    db,
    file,
    current_user
):

    response = await upload_profile_image_service(
        db=db,
        file=file,
        current_user=current_user
    )

    return success_response(
        message="Profile image uploaded successfully",
        data=response,
        status_code=200
    )
