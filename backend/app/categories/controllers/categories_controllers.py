from ...utils.api_response import (
    success_response
)
from ...categories.services.categories_services import (
    create_category_service 
)
from ...categories.services.categories_services import (
    get_categories_service,
    get_category_by_id_service,
    update_category_service
)
from ...categories.services.categories_services import (
    delete_category_service
)

async def update_category_controller(
    db,
    category_id: int,
    data: dict
):

    response = await update_category_service(
        db=db,
        category_id=category_id,
        data=data
    )

    return success_response(
        message="Category updated successfully",
        data=response,
        status_code=200
    )

async def get_category_by_id_controller(
    db,
    category_id: int
):
    response = await get_category_by_id_service(
        db=db,
        category_id=category_id
    )
    return success_response(
        message="Category fetched successfully",
        data=response,
        status_code=200
    )
    
async def get_categories_controller(
    db,
    page: int,
    limit: int,
    search: str,
    # is_active: bool,
    parent_id: int,
    top_level_only: bool = False,
    subcategories_only: bool = False,
):

    response = await get_categories_service(
        db=db,
        page=page,
        limit=limit,
        search=search,
        # is_active=is_active,
        parent_id=parent_id,
        top_level_only=top_level_only,
        subcategories_only=subcategories_only,
    )

    return success_response(
        message="Categories fetched successfully",
        data=response,
        status_code=200
    )

async def create_category_controller(
    db,
    data: dict
):
    response = await create_category_service(
        db=db,
        data=data
    )

    return success_response(
        message="Category Created Successfully",
        data=response,
        status_code=201
    )


async def delete_category_controller(
    db,
    category_id: int
):
    response = await delete_category_service(
        db=db,
        category_id=category_id
    )

    return success_response(
        message="Category soft-deleted successfully",
        data=response,
        status_code=200
    )