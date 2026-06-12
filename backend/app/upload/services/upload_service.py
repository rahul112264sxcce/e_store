import uuid
import base64
import httpx
import os

from dotenv import load_dotenv


load_dotenv()


async def upload_image_service(file, folder: str = "/profile-images"):

    file_bytes = await file.read()

    encoded_file = base64.b64encode(
        file_bytes
    ).decode("utf-8")

    file_name = f"{uuid.uuid4()}-{file.filename}"

    # Use ImageKit HTTP API directly
    url = "https://upload.imagekit.io/api/v1/files/upload"
    
    auth = (
        os.environ.get("IMAGEKIT_PRIVATE_KEY"),
        ""
    )

    data = {
        "file": encoded_file,
        "fileName": file_name,
        "folder": folder
    }

    async with httpx.AsyncClient() as client:
        response = await client.post(
            url,
            data=data,
            auth=auth
        )

    result = response.json()

    if response.status_code != 200:
        raise Exception(f"ImageKit upload failed: {result.get('message', 'Unknown error')}")

    return {
        "image_url": result.get("url"),
        "image_file_id": result.get("fileId"),
    }


async def delete_image_service(file_id: str) -> None:
    url = f"https://api.imagekit.io/v1/files/{file_id}"
    auth = (
        os.environ.get("IMAGEKIT_PRIVATE_KEY"),
        ""
    )

    async with httpx.AsyncClient() as client:
        response = await client.delete(url, auth=auth)

    if response.status_code not in (200, 204):
        result = response.json() if response.content else {}
        raise Exception(
            f"ImageKit delete failed: {result.get('message', 'Unknown error')}"
        )