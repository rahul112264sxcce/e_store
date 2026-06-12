from app.products.repositories.products_repositories import (
    decrement_stock_repository,
    increment_stock_repository,
)
from app.utils.exceptions import BadRequestException

STOCK_DEDUCTED_STATUSES = frozenset({"confirmed", "processing", "shipped", "delivered"})
STOCK_DEDUCT_ON_TRANSITION = frozenset({"confirmed", "processing"})


async def apply_stock_changes_for_status_transition(
    db,
    order,
    previous_status: str,
    new_status: str,
) -> None:
    if previous_status == "pending" and new_status in STOCK_DEDUCT_ON_TRANSITION:
        if not order.items:
            return

        for item in order.items:
            success = await decrement_stock_repository(
                db, item.product_id, item.quantity
            )
            if not success:
                raise BadRequestException(
                    f"Insufficient stock for '{item.product_name}'. "
                    "Order cannot be placed."
                )
        return

    if should_restore_stock(previous_status, new_status):
        if not order.items:
            return

        for item in order.items:
            await increment_stock_repository(db, item.product_id, item.quantity)


def should_restore_stock(previous_status: str, new_status: str) -> bool:
    return (
        new_status in ("cancelled", "refunded")
        and previous_status in STOCK_DEDUCTED_STATUSES
    )
