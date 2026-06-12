import re

def validate_required_string(value: str, field_name: str):
    if not value.strip():
        raise ValueError(f"{field_name} is required")
    return value.strip()

def validate_email(value: str):
    value = value.strip().lower()
    pattern = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"
    if not re.match(pattern, value):
        raise ValueError("Invalid email address")
    return value

def validate_password(value: str):
    if len(value) < 6:
        raise ValueError("Password must be at least 6 characters")
    return value

def validate_phone_number(value: str):
    pattern = r"^[0-9]{10}$"
    if not re.match(pattern, value):
        raise ValueError("Invalid phone number")
    return value

def validate_gender(value: str):
    allowed_genders = ["male", "female", "other"]
    if value.lower() not in allowed_genders:
        raise ValueError(
            "Gender must be male, female or other"
        )
    return value.lower()