from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Integer, String, Text,Enum as SQLEnum
from sqlalchemy.orm import Mapped, mapped_column
from app.database.database import Base
from app.notification.schemas.notification_schemas import NotificationType

class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )
    message: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    type: Mapped[NotificationType] = mapped_column(
        SQLEnum(NotificationType),
        nullable=False,
)
    reference_id: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )  # order_id etc
    is_read: Mapped[bool] = mapped_column(
        Boolean,
        default=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )