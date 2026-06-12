from math import ceil

from ...featured.repositories.featured_repositories import (
    create_featured_repository,
    delete_featured_repository,
    get_featured_banner_by_id_repository,
    get_featured_banners_repository,
    update_featured_repository,
)
from ...utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)


def _featured_to_dict(banner):
    return {
        "id": banner.id,
        "image_url": banner.image_url,
        "redirect_url": banner.redirect_url,
        "is_active": banner.is_active,
        "created_at": banner.created_at,
    }


async def create_featured_service(db, data: dict):
    try:
        if not data.get("image_url", "").strip():
            raise BadRequestException("Image URL is required")

        payload = {
            "image_url": data["image_url"].strip(),
            "redirect_url": data.get("redirect_url", "").strip() or None,
            "is_active": data.get("is_active", True),
        }

        banner = await create_featured_repository(db=db, data=payload)
        return _featured_to_dict(banner)

    except BadRequestException:
        raise

    except Exception as e:
        await db.rollback()
        print("CREATE FEATURED BANNER ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while creating featured banner"
        )


async def get_featured_banners_service(
    db,
    page: int = 1,
    limit: int = 10,
    is_active: bool | None = True,
):
    try:
        banners, total = await get_featured_banners_repository(
            db=db,
            page=page,
            limit=limit,
            is_active=is_active,
        )

        return {
            "data": [_featured_to_dict(banner) for banner in banners],
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "total_pages": ceil(total / limit) if total > 0 else 1,
            },
        }

    except Exception as e:
        print("GET FEATURED BANNERS ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while fetching featured banners"
        )


async def get_featured_banner_by_id_service(db, banner_id: int):
    banner = await get_featured_banner_by_id_repository(
        db=db,
        banner_id=banner_id,
    )

    if not banner:
        raise NotFoundException("Featured banner not found")

    return _featured_to_dict(banner)


async def update_featured_service(db, banner_id: int, data: dict):
    try:
        banner = await get_featured_banner_by_id_repository(
            db=db,
            banner_id=banner_id,
        )

        if not banner:
            raise NotFoundException("Featured banner not found")

        update_payload = dict(data)

        if "image_url" in update_payload and update_payload["image_url"] is not None:
            image_url = update_payload["image_url"].strip()
            if not image_url:
                raise BadRequestException("Image URL is required")
            update_payload["image_url"] = image_url

        if "redirect_url" in update_payload:
            redirect_url = update_payload["redirect_url"]
            update_payload["redirect_url"] = (
                redirect_url.strip() if isinstance(redirect_url, str) and redirect_url else None
            )

        updated_banner = await update_featured_repository(
            db=db,
            banner=banner,
            data=update_payload,
        )

        return _featured_to_dict(updated_banner)

    except (BadRequestException, NotFoundException):
        raise

    except Exception as e:
        await db.rollback()
        print("UPDATE FEATURED BANNER ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while updating featured banner"
        )


async def delete_featured_service(db, banner_id: int):
    try:
        deleted = await delete_featured_repository(
            db=db,
            banner_id=banner_id,
        )

        if not deleted:
            raise NotFoundException("Featured banner not found")

        return {"banner_id": banner_id}

    except NotFoundException:
        raise

    except Exception as e:
        await db.rollback()
        print("DELETE FEATURED BANNER ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong while deleting featured banner"
        )
