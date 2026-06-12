from sqlalchemy import select

from app.payment.models.payment_models import Payment
from app.utils.base_repository import BaseRepository


async def create_payment(db, data: dict):
    return await BaseRepository.create(db=db, model=Payment, data=data)


async def get_payment_by_order_id(db, order_id: int):
    query = select(Payment).where(Payment.order_id == order_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_payment_by_razorpay_order_id(db, razorpay_order_id: str):
    query = select(Payment).where(Payment.razorpay_order_id == razorpay_order_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def update_payment(db, payment: Payment, data: dict):
    for key, value in data.items():
        setattr(payment, key, value)
    await db.commit()
    await db.refresh(payment)
    return payment
