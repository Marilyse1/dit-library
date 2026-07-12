import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr

from app.enums.user_role import UserRole


class UserBase(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: str
    role: UserRole


class UserCreate(UserBase):
    pass


class UserUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    role: UserRole | None = None
    is_active: bool | None = None


class UserResponse(UserBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)