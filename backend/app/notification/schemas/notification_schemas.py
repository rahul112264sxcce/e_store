from enum import Enum

class NotificationType(str, Enum):
    ORDER = "order"
    SUBSCRIBER = "subscriber"
