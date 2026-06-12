from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Query,
)

from app.upload.controllers.upload_controller import (
    delete_image_controller,
    upload_image_controller,
)
from app.utils.jwt import get_current_user

router = APIRouter()


@router.post("/upload/image")
async def upload_image(
    file: UploadFile = File(...),
    folder: str = Query(default="/profile-images"),
    current_user = Depends(get_current_user)
):
    return await upload_image_controller(
        file=file,
        folder=folder,
    )


@router.delete("/upload/image/{file_id}")
async def delete_image(
    file_id: str,
    current_user=Depends(get_current_user),
):
    return await delete_image_controller(file_id=file_id)