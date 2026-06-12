from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.payment.controllers.payment_controllers import (
    create_razorpay_order_controller,
    verify_payment_controller,
    cod_payment_controller,
    get_payment_status_controller,
    get_payment_status_admin_controller,
)
from app.payment.schemas.payment_schemas import (
    CreateRazorpayOrderSchema,
    VerifyPaymentSchema,
    CodPaymentSchema,
)
from app.utils.auth_middleware import get_current_user, require_admin

router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)


@router.post("/create-order")
async def create_razorpay_order(
    request: CreateRazorpayOrderSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await create_razorpay_order_controller(db, current_user.id, request)


@router.post("/verify")
async def verify_payment(
    request: VerifyPaymentSchema,
    db: AsyncSession = Depends(get_db),
):
    return await verify_payment_controller(db, request)


@router.post("/cod")
async def cod_payment(
    request: CodPaymentSchema,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await cod_payment_controller(db, current_user.id, request)


@router.get("/status/{order_id}")
async def get_payment_status(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await get_payment_status_controller(db, current_user.id, order_id)


@router.get("/admin/status/{order_id}")
async def admin_get_payment_status(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_admin),
):
    return await get_payment_status_admin_controller(db, order_id)
