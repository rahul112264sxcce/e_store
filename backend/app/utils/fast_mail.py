from fastapi_mail import FastMail, ConnectionConfig
from app.utils.settings import get_settings

settings = get_settings()

conf = ConnectionConfig(
    MAIL_USERNAME=settings.MAIL_USERNAME,
    MAIL_PASSWORD=settings.MAIL_PASSWORD,
    MAIL_FROM=settings.MAIL_FROM,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_FROM_NAME=settings.MAIL_FROM_NAME,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
    USE_CREDENTIALS=settings.USE_CREDENTIALS,
    VALIDATE_CERTS=settings.VALIDATE_CERTS,
)

fm = FastMail(conf)

# from typing import List

# from fastapi import BackgroundTasks, FastAPI
# from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType, NameEmail
# from pydantic import BaseModel, EmailStr
# from starlette.responses import JSONResponse
# from utils.settings import Settings


# class EmailSchema(BaseModel):
#     email: List[NameEmail]  # Supports both "user@example.com" and "Name <user@example.com>" formats


# conf = ConnectionConfig(
#     MAIL_USERNAME =Settings.MAIL_USERNAME,
#     MAIL_PASSWORD = Settings.MAIL_PASSWORD,
#     MAIL_FROM = Settings.MAIL_FROM,
#     MAIL_PORT = Settings.MAIL_PORT,
#     MAIL_SERVER = Settings.MAIL_SERVER,
#     MAIL_FROM_NAME = Settings.MAIL_FROM_NAME,
#     MAIL_STARTTLS = True,
#     MAIL_SSL_TLS = False,
#     USE_CREDENTIALS = True,
#     VALIDATE_CERTS = True
# )


# app = FastAPI()




# async def simple_send(email: EmailSchema) -> JSONResponse:
    
#     html = """<p>Thanks for using Fastapi-mail</p>"""

#     message = MessageSchema(
#         subject="Order Dispatcched",
#         recipients=email,  
#         body=html,
#         subtype=MessageType.html)

#     fm = FastMail(conf)
#     await fm.send_message(message)
#     return JSONResponse(status_code=200, content={"message": "email has been sent"})     