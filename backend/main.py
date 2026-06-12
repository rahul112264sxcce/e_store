import os
from dotenv import load_dotenv
from fastapi import FastAPI
from sqlalchemy import text
from contextlib import asynccontextmanager
from app.database.database import engine, Base
#want to remove this file after testing
from app.database.schema_migrations import (
    ensure_category_image_columns,
    ensure_category_name_parent_unique,
    ensure_product_image_columns,
    ensure_orders_payments_tables,
    ensure_delivery_agent_role_enum,
    ensure_order_cancellation_columns,
    ensure_product_categories_table,
)
from app.utils.exceptions import AppException
from app.utils.exception_handlers import app_exception_handler
from app.auth.routes.auth_routes import router as auth_router
from app.categories.routes.categories_routes import router as categories_router     
from app.products.routes.products_routes import router as products_router     
from app.upload.routes.upload_routes import router as upload_router
from app.users.routes.users_routes import router as users_router
from app.cart.routes.cart_routes import router as cart_router
from app.wishlist.routes.wishlist_routes import router as wishlist_router
from app.orders.routes.orders_routes import router as orders_router
from app.payment.routes.payment_routes import router as payment_router
from app.featured.routes.featured_routes import router as featured_router
from app.subscriber.routes.subscriber_routes import router as subscriber_router
from app.notification.routes.notification_routes import router as notification_router
# from app.orders.models.orders_models import Address, Order, OrderItem 
# from app.payment.models.payment_models import Payment 
# from app.featured.models.featured_models import FeaturedBanner  
from fastapi_limiter import FastAPILimiter
from app.utils.rate_limiter import redis_client
from fastapi.middleware.cors import CORSMiddleware


load_dotenv()
backend_base_url = os.getenv("BACKEND_BASE_URL")

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            # await ensure_category_image_columns(conn)
            # await ensure_product_image_columns(conn)
            # await ensure_category_name_parent_unique(conn)
            # await ensure_orders_payments_tables(conn)
            # await ensure_delivery_agent_role_enum(conn)
            # await ensure_order_cancellation_columns(conn)
            await ensure_product_categories_table(conn)
            await conn.execute(text("SELECT 1"))
        await FastAPILimiter.init(redis_client)
        print("Database connected successfully")
        print("Redis connected successfully")
    except Exception as e:
        print("Startup error =>", str(e))
    yield

app = FastAPI(lifespan=lifespan)

origins = [os.getenv("FRONTEND_URL")]
    
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "ok"}

app.include_router(auth_router, prefix=backend_base_url)
app.include_router(upload_router, prefix=backend_base_url)
app.include_router(categories_router, prefix=backend_base_url)
app.include_router(products_router, prefix=backend_base_url)
app.include_router(users_router, prefix=backend_base_url)
app.include_router(cart_router, prefix=backend_base_url)
app.include_router(wishlist_router, prefix=backend_base_url)
app.include_router(orders_router, prefix=backend_base_url)
app.include_router(payment_router, prefix=backend_base_url)
app.include_router(featured_router,prefix=backend_base_url)
app.include_router(subscriber_router,prefix=backend_base_url)
app.include_router(notification_router,prefix=backend_base_url)
app.add_exception_handler(
    AppException,
    app_exception_handler
)

