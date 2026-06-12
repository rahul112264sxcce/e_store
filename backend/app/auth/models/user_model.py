from sqlalchemy import (String,Integer,Boolean,DateTime,Enum)
from sqlalchemy.orm import Mapped, mapped_column
from datetime import datetime
from app.auth.schemas.auth_schema import UserRole
from app.database.database import Base

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    email: Mapped[str] = mapped_column(
        String(150),
        unique=True,
        index=True,
        nullable=False
    )

    phone_number: Mapped[str] = mapped_column(
        String(20),
        unique=True,
        nullable=True
    )

    password: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=True
    )
    
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole, values_callable=lambda roles: [role.value for role in roles]),
        default=UserRole.CUSTOMER,
        nullable=False,
    )
    
    # role: Mapped[str] = mapped_column(
    #     String(30),
    #     default="customer"
    # )

    profile_image: Mapped[str] = mapped_column(
        String(500),
        nullable=True
    )

    last_login: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=True
    )

    gender: Mapped[str] = mapped_column(
        String(20),
        nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    deleted_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=True
    )    



# class User(Base):

#     __tablename__ = "users"

#     id = Column(Integer, primary_key=True, index=True)

#     name = Column(String)

#     email = Column(String, unique=True)

#     password = Column(String)