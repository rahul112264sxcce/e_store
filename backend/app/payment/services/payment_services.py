import hashlib
import hmac
import json
import os
import razorpay

from app.orders.repositories.orders_repositoriess import get_order_by_id, update_order_status
from app.payment.repositories.payment_repositories import (
    create_payment,
    get_payment_by_order_id,
    get_payment_by_razorpay_order_id,
    update_payment,
)
from app.utils.exceptions import (
    BadRequestException,
    InternalServerException,
    NotFoundException,
)


def _get_razorpay_client():
    key_id = os.getenv("RAZORPAY_KEY_ID")
    key_secret = os.getenv("RAZORPAY_KEY_SECRET")
    if not key_id or not key_secret:
        raise InternalServerException("Razorpay not configured")
    return razorpay.Client(auth=(key_id, key_secret))


def _payment_to_dict(payment) -> dict:
    return {
        "id": payment.id,
        "order_id": payment.order_id,
        "amount": float(payment.amount),
        "payment_method": payment.payment_method,
        "status": payment.status,
        "razorpay_order_id": payment.razorpay_order_id,
        "razorpay_payment_id": payment.razorpay_payment_id,
        "transaction_id": payment.transaction_id,
        "created_at": payment.created_at,
        "updated_at": payment.updated_at,
    }


async def create_razorpay_order_service(db, user_id: int, order_id: int):
    try:
        order = await get_order_by_id(db, order_id)
        if not order or order.user_id != user_id:
            raise NotFoundException("Order not found")

        if order.status != "pending":
            raise BadRequestException("Order is not in pending state")

        existing = await get_payment_by_order_id(db, order_id)
        if existing:
            if existing.razorpay_order_id:
                return {
                    "razorpay_order_id": existing.razorpay_order_id,
                    "amount": float(order.total_amount),
                    "currency": "INR",
                }
            raise BadRequestException("Payment already initiated for this order")

        client = _get_razorpay_client()
        amount_in_paise = int(order.total_amount * 100)

        razorpay_order = client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": order.order_number,
            "payment_capture": 1,
        })

        await create_payment(db, {
            "order_id": order.id,
            "user_id": user_id,
            "amount": order.total_amount,
            "payment_method": "razorpay",
            "status": "pending",
            "razorpay_order_id": razorpay_order["id"],
        })

        return {
            "razorpay_order_id": razorpay_order["id"],
            "amount": float(order.total_amount),
            "currency": "INR",
        }

    except (NotFoundException, BadRequestException):
        raise
    except Exception as e:
        print("CREATE RAZORPAY ORDER ERROR =>", str(e))
        raise InternalServerException("Something went wrong while creating payment order")


async def verify_payment_service(db, razorpay_order_id: str, razorpay_payment_id: str, razorpay_signature: str):
    try:
        key_secret = os.getenv("RAZORPAY_KEY_SECRET")
        if not key_secret:
            raise InternalServerException("Razorpay not configured")

        expected_signature = hmac.new(
            key_secret.encode(),
            f"{razorpay_order_id}|{razorpay_payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()

        if expected_signature != razorpay_signature:
            raise BadRequestException("Invalid payment signature")

        payment = await get_payment_by_razorpay_order_id(db, razorpay_order_id)
        if not payment:
            raise NotFoundException("Payment record not found")

        await update_payment(db, payment, {
            "status": "paid",
            "razorpay_payment_id": razorpay_payment_id,
            "razorpay_signature": razorpay_signature,
        })

        order = await get_order_by_id(db, payment.order_id)
        if order and order.status == "pending":
            await update_order_status(db, order, "confirmed")

        return _payment_to_dict(payment)

    except (NotFoundException, BadRequestException):
        raise
    except Exception as e:
        print("VERIFY PAYMENT ERROR =>", str(e))
        raise InternalServerException("Something went wrong while verifying payment")


async def cod_payment_service(db, user_id: int, order_id: int):
    try:
        order = await get_order_by_id(db, order_id)
        if not order or order.user_id != user_id:
            raise NotFoundException("Order not found")

        if order.status != "pending":
            raise BadRequestException("Order is not in pending state")

        existing = await get_payment_by_order_id(db, order_id)
        if existing:
            raise BadRequestException("Payment already exists for this order")

        payment = await create_payment(db, {
            "order_id": order.id,
            "user_id": user_id,
            "amount": order.total_amount,
            "payment_method": "cod",
            "status": "pending",
        })

        await update_order_status(db, order, "confirmed")

        return _payment_to_dict(payment)

    except (NotFoundException, BadRequestException):
        raise
    except Exception as e:
        await db.rollback()
        print("COD PAYMENT ERROR =>", str(e))
        raise InternalServerException("Something went wrong while processing COD payment")


async def get_payment_status_service(db, order_id: int, user_id: int):
    order = await get_order_by_id(db, order_id)
    if not order or order.user_id != user_id:
        raise NotFoundException("Order not found")

    payment = await get_payment_by_order_id(db, order_id)
    if not payment:
        raise NotFoundException("Payment not found for this order")

    return _payment_to_dict(payment)


async def get_payment_status_admin_service(db, order_id: int):
    payment = await get_payment_by_order_id(db, order_id)
    if not payment:
        raise NotFoundException("Payment not found for this order")
    return _payment_to_dict(payment)
