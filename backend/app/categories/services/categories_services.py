from math import ceil
from slugify import slugify
from sqlalchemy.exc import IntegrityError

from ...categories.repositories.categories_repositories import (
    category_has_children_repository,
    create_category_repository,
    get_categories_repository,
    get_category_by_id_repository,
    get_category_by_name_and_parent_repository,
    update_category_repository,
    soft_delete_category_repository,
)
from ...utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)


def _category_to_dict(category):
    return {
        "id": category.id,
        "name": category.name,
        "description": category.description,
        "image_url": category.image_url,
        "image_file_id": category.image_file_id,
        "parent_id": category.parent_id,
    }


async def is_circular_parent(
    db,
    category_id: int,
    parent_id: int
):
    current_parent_id = parent_id

    while current_parent_id is not None:
        parent_category = await get_category_by_id_repository(
            db=db,
            category_id=current_parent_id,
        )

        if not parent_category:
            break

        if parent_category.id == category_id:
            return True

        current_parent_id = parent_category.parent_id

    return False


async def _validate_top_level_parent(
    db,
    parent_id: int,
):
    parent_category = await get_category_by_id_repository(
        db=db,
        category_id=parent_id,
    )

    if not parent_category:
        raise BadRequestException("Parent category not found")

    if parent_category.parent_id is not None:
        raise BadRequestException(
            "Subcategory must belong to a top-level category"
        )

    return parent_category


async def _validate_unique_category_name(
    db,
    name: str,
    parent_id: int | None,
    exclude_id: int | None = None,
):
    normalized_name = name.strip()

    if len(normalized_name) < 2:
        raise BadRequestException("Category name is required")

    existing = await get_category_by_name_and_parent_repository(
        db=db,
        name=normalized_name,
        parent_id=parent_id,
    )

    if existing and existing.id != exclude_id:
        if parent_id is None:
            raise BadRequestException("A category with this name already exists")
        raise BadRequestException(
            "A subcategory with this name already exists under this category"
        )


async def update_category_service(
    db,
    category_id: int,
    data: dict
):
    try:
        if data.get("parent_id") == 0:
            data["parent_id"] = None

        if data.get("parent_id") == category_id:
            raise BadRequestException("Category cannot be its own parent")

        if data.get("parent_id") is not None:
            await _validate_top_level_parent(
                db=db,
                parent_id=data["parent_id"],
            )

            has_children = await category_has_children_repository(
                db=db,
                category_id=category_id,
            )

            if has_children:
                raise BadRequestException(
                    "A subcategory cannot have subcategories"
                )

            is_circular = await is_circular_parent(
                db=db,
                category_id=category_id,
                parent_id=data["parent_id"],
            )

            if is_circular:
                raise BadRequestException(
                    "Circular category hierarchy detected"
                )

        category = await get_category_by_id_repository(
            db=db,
            category_id=category_id,
        )

        if not category:
            raise NotFoundException("Category not found")

        next_name = data.get("name", category.name)
        next_parent_id = (
            data["parent_id"] if "parent_id" in data else category.parent_id
        )

        await _validate_unique_category_name(
            db=db,
            name=next_name,
            parent_id=next_parent_id,
            exclude_id=category_id,
        )

        updated_category = await update_category_repository(
            db=db,
            category=category,
            data=data,
        )

        return _category_to_dict(updated_category)

    except IntegrityError as e:
        await db.rollback()
        error = str(e.orig)

        if (
            "Duplicate entry" in error
            or "UNIQUE constraint failed" in error
        ):
            parent_id = data.get("parent_id")
            if parent_id in [0, "0", ""]:
                parent_id = None

            if parent_id is None:
                raise BadRequestException(
                    "A category with this name already exists"
                )
            raise BadRequestException(
                "A subcategory with this name already exists under this category"
            )

        raise BadRequestException(error)

    except (BadRequestException, NotFoundException):
        raise

    except Exception as e:
        await db.rollback()
        print("UPDATE CATEGORY ERROR =>", str(e))
        raise InternalServerException("Something went wrong")


async def get_category_by_id_service(
    db,
    category_id: int
):
    category = await get_category_by_id_repository(
        db=db,
        category_id=category_id,
    )

    if not category:
        raise NotFoundException("Category not found")

    return _category_to_dict(category)



async def get_categories_service(
    db,
    page: int = 1,
    limit: int = 10,
    search: str = None,
    # is_active: bool = None,
    parent_id: int = None,
    top_level_only: bool = False,
    subcategories_only: bool = False,
):
    try:
        categories, total = await get_categories_repository(
            db=db,
            page=page,
            limit=limit,
            search=search,
            parent_id=parent_id,
            top_level_only=top_level_only,
            subcategories_only=subcategories_only,
        )
        return {
            "data": [
                {
                    "id": category.id,
                    "name": category.name,
                    "description": category.description,
                    "parent_id": category.parent_id,
                    "parent_name": parent_name,
                    "children_count": children_count or 0,
                    "image_url": category.image_url,
                }
                for category, parent_name, children_count in categories
            ],
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "total_pages": ceil(total / limit) if total > 0 else 1,
            }
        }

    except Exception as e:
        print("GET CATEGORY ERROR =>", str(e))
        raise InternalServerException(
            "Something went wrong"
        )

# async def get_categories_service(
#     db,
#     page: int = 1,
#     limit: int = 10,
#     search: str = None,
#     parent_id: int = None
# ):
#     try:
#         categories = await get_categories_repository(
#             db=db,
#             page=page,
#             limit=limit,
#             search=search,
#             # is_active=is_active,
#             parent_id=parent_id,
#         )
#         print(categories, 'categories in service')
#         return [
#             {
#                 "id": category.id,
#                 "name": category.name,
#                 "description": category.description,
#                 "parent_id": category.parent_id,
#             }
#             for category in categories
#         ]
#         #return [_category_to_dict(category) for category in categories]

#     except Exception as e:
#         print("GET CATEGORY ERROR =>", str(e))
#         raise InternalServerException("Something went wrong")




async def create_category_service(
    db,
    data: dict,
):
    try:
        parent_id = data.get("parent_id")

        if parent_id in [0, "0", ""]:
            parent_id = None

        if parent_id is not None:
            await _validate_top_level_parent(
                db=db,
                parent_id=parent_id,
            )

        category_name = data["name"].strip()

        await _validate_unique_category_name(
            db=db,
            name=category_name,
            parent_id=parent_id,
        )

        category_payload = {
        "name": category_name,
        "description": data.get("description"),
        "parent_id": parent_id,
        "image_url": data.get("image_url"),
        "image_file_id": data.get("image_file_id"),
        }

        category = await create_category_repository(
            db=db,
            data=category_payload,
        )

        return {
            "id": category.id,
            "name": category.name,
            "description": category.description,
            "parent_id": category.parent_id,
            "image_url": category.image_url,
            "image_file_id": category.image_file_id,
        }
             
    except IntegrityError as e:
             await db.rollback()

             error = str(e.orig)

             if (
                 "Duplicate entry" in error
                 or "UNIQUE constraint failed" in error
             ):
                 if parent_id is None:
                     raise BadRequestException(
                         "A category with this name already exists"
                     )
                 raise BadRequestException(
                     "A subcategory with this name already exists under this category"
                 )

             raise BadRequestException(error);
                     
    except BadRequestException:
         raise

    except Exception as e:
         await db.rollback()

         print(
             "CREATE CATEGORY ERROR =>",
             str(e),
         )

         raise InternalServerException(
             "Something went wrong while creating category"
         )


async def delete_category_service(
    db,
    category_id: int
):
    try:
        deleted = await soft_delete_category_repository(
            db=db,
            category_id=category_id,
        )

        if not deleted:
            raise NotFoundException("Category not found")

        return {"deleted_ids": deleted}

    except (NotFoundException, BadRequestException):
        raise

    except Exception as e:
        await db.rollback()
        print("DELETE CATEGORY ERROR =>", str(e))
        raise InternalServerException("Something went wrong")
        
    
    # try:
    #     name = data.get("name", "").strip()

    #     if not name:
    #         raise BadRequestException(
    #             "Category name is required"
    #         )

    #     parent_id = data.get("parent_id")

    #     if parent_id in [0, "0", ""]:
    #         parent_id = None

    #     # Validate Parent Category
    #     if parent_id is not None:
    #         parent_category = await get_category_by_id_repository(
    #             db=db,
    #             category_id=parent_id,
    #         )

    #         if not parent_category:
    #             raise BadRequestException(
    #                 "Parent category not found"
    #             )

    #     # slug = slugify(name)

    #     category_payload = {
    #         "name": name,
    #         # "slug": slug,
    #         "description": data.get("description"),
    #         # "image_url": data.get("image_url"),
    #         # "image_file_id": data.get("image_file_id"),
    #         "parent_id": parent_id,
    #         # "is_active": data.get("is_active", True),
    #     }

    #     category = await create_category_repository(
    #         db=db,
    #         data=category_payload,
    #     )

    #     return _category_to_dict(category)

    # except IntegrityError as e:
    #     await db.rollback()

    #     error = str(e.orig)

    #     if (
    #         "Duplicate entry" in error
    #         or "UNIQUE constraint failed" in error
    #     ):
    #         raise BadRequestException(
    #             "Category already exists"
    #         )

    #     raise BadRequestException(error)

    # except BadRequestException:
    #     raise

    # except Exception as e:
    #     await db.rollback()

    #     print(
    #         "CREATE CATEGORY ERROR =>",
    #         str(e),
    #     )

    #     raise InternalServerException(
    #         "Something went wrong while creating category"
    #     )


# async def create_category_service(
#     db,
#     data: dict,
# ):
    
#     try:
#         parent_id = data.get("parent_id")

#         if parent_id in [0, "0", ""]:
#             parent_id = None

#         # Sub Category
#         if parent_id is not None:
#             parent_category = await get_category_by_id_repository(
#                 db=db,
#                 category_id=parent_id,
#             )

#             if not parent_category:
#                 raise BadRequestException(
#                     "Parent category not found"
#                 )

#             if not parent_category:
#                 raise BadRequestException("Parent category not found")

#         slug = slugify(data["name"].strip())

#         category_payload = {
#             "name": data["name"].strip(),
#             "slug": slug,
#             "description": data.get("description"),
#             "image_url": data.get("image_url"),
#             "image_file_id": data.get("image_file_id"),
#             "parent_id": parent_id,
#             "is_active": data.get("is_active", True),
#         }

#         category = await create_category_repository(
#             db=db,
#             data=category_payload,
#         )

#         return _category_to_dict(category)

#     except IntegrityError as e:
#         await db.rollback()

#         error = str(e.orig)

#         if "Duplicate entry" in error or "UNIQUE constraint failed" in error:
#             raise BadRequestException("Category already exists")

#         raise BadRequestException(error)

#     except BadRequestException:
#         raise

#     except Exception as e:
#         await db.rollback()
#         print("CREATE CATEGORY ERROR =>", str(e))
#         raise InternalServerException(
#             "Something wrong  creating category"
#         )
