from app.payment.schemas.payment_schemas import (
    CreateRazorpayOrderSchema,
    VerifyPaymentSchema,
    CodPaymentSchema,
)
from app.payment.services.payment_services import (
    create_razorpay_order_service,
    verify_payment_service,
    cod_payment_service,
    get_payment_status_service,
    get_payment_status_admin_service,
)
from app.utils.api_response import success_response


async def create_razorpay_order_controller(db, user_id: int, request: CreateRazorpayOrderSchema):
    data = await create_razorpay_order_service(db, user_id, request.order_id)
    return success_response(message="Razorpay order created successfully", data=data, status_code=201)


async def verify_payment_controller(db, request: VerifyPaymentSchema):
    data = await verify_payment_service(
        db,
        request.razorpay_order_id,
        request.razorpay_payment_id,
        request.razorpay_signature,
    )
    return success_response(message="Payment verified successfully", data=data, status_code=200)


async def cod_payment_controller(db, user_id: int, request: CodPaymentSchema):
    data = await cod_payment_service(db, user_id, request.order_id)
    return success_response(message="COD order placed successfully", data=data, status_code=201)


async def get_payment_status_controller(db, user_id: int, order_id: int):
    data = await get_payment_status_service(db, order_id, user_id)
    return success_response(message="Payment status fetched successfully", data=data, status_code=200)


async def get_payment_status_admin_controller(db, order_id: int):
    data = await get_payment_status_admin_service(db, order_id)
    return success_response(message="Payment status fetched successfully", data=data, status_code=200)
