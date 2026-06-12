from app.utils.api_response import success_response
from ...products.services.products_services import (
    create_product_service,
    delete_product_service,
    get_product_by_id_service,
    get_products_service,
    update_product_service,
)


async def get_products_controller(
    db,
    page: int,
    limit: int,
    search: str,
    category_id: int,
    is_featured: bool,
    is_active: bool,
    sort_by: str,
    sort_order: str,
):
    response = await get_products_service(
        db=db,
        page=page,
        limit=limit,
        search=search,
        category_id=category_id,
        is_featured=is_featured,
        is_active=is_active,
        sort_by=sort_by,
        sort_order=sort_order,
    )

    return success_response(
        message="Products fetched successfully",
        data=response,
        status_code=200
    )


async def get_product_by_id_controller(
    db,
    product_id: int,
    is_active: bool,
):
    response = await get_product_by_id_service(
        db=db,
        product_id=product_id,
        is_active=is_active,
    )

    return success_response(
        message="Product fetched successfully",
        data=response,
        status_code=200
    )


async def create_product_controller(
    db,
    data: dict
):
    response = await create_product_service(
        db=db,
        data=data
    )

    return success_response(
        message="Product Created Successfully",
        data=response,
        status_code=201
    )


async def update_product_controller(
    db,
    product_id: int,
    data: dict,
):
    response = await update_product_service(
        db=db,
        product_id=product_id,
        data=data,
    )

    return success_response(
        message="Product updated successfully",
        data=response,
        status_code=200,
    )

async def delete_product_controller(
    db,
    product_id: int,
):
    response = await delete_product_service(
        db=db,
        product_id=product_id,
    )
    return success_response(
        message="Product deleted successfully",
        data=response,
        status_code=200,
    )