from app.upload.services.upload_service import (
    delete_image_service,
    upload_image_service,
)

from app.utils.api_response import (
    success_response
)


async def upload_image_controller(file, folder: str = "/profile-images"):

    response = await upload_image_service(
        file=file,
        folder=folder,
    )

    return success_response(
        message="Image uploaded successfully",
        data=response,
        status_code=200
    )


async def delete_image_controller(file_id: str):
    await delete_image_service(file_id=file_id)

    return success_response(
        message="Image deleted successfully",
        data=None,
        status_code=200
    )