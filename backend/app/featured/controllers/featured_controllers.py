from ...featured.services.featured_services import (
    create_featured_service,
    delete_featured_service,
    get_featured_banner_by_id_service,
    get_featured_banners_service,
    update_featured_service,
)
from ...utils.api_response import success_response


async def create_featured_controller(db, data: dict):
    response = await create_featured_service(db=db, data=data)

    return success_response(
        message="Featured banner created successfully",
        data=response,
        status_code=201,
    )


async def get_featured_banners_controller(
    db,
    page: int,
    limit: int,
    is_active: bool | None,
):
    response = await get_featured_banners_service(
        db=db,
        page=page,
        limit=limit,
        is_active=is_active,
    )

    return success_response(
        message="Featured banners fetched successfully",
        data=response,
        status_code=200,
    )


async def get_featured_banner_by_id_controller(db, banner_id: int):
    response = await get_featured_banner_by_id_service(
        db=db,
        banner_id=banner_id,
    )

    return success_response(
        message="Featured banner fetched successfully",
        data=response,
        status_code=200,
    )


async def update_featured_controller(db, banner_id: int, data: dict):
    response = await update_featured_service(
        db=db,
        banner_id=banner_id,
        data=data,
    )

    return success_response(
        message="Featured banner updated successfully",
        data=response,
        status_code=200,
    )


async def delete_featured_controller(db, banner_id: int):
    response = await delete_featured_service(
        db=db,
        banner_id=banner_id,
    )

    return success_response(
        message="Featured banner deleted successfully",
        data=response,
        status_code=200,
    )
