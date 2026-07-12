import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.category import CategoryResponse


class BookBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    author: str = Field(min_length=1, max_length=255)
    isbn: str = Field(min_length=5, max_length=20)
    quantity: int = Field(gt=0)
    category_id: uuid.UUID


class BookCreate(BookBase):
    pass


class BookUpdate(BaseModel):
    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    author: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    isbn: str | None = Field(
        default=None,
        min_length=5,
        max_length=20
    )

    quantity: int | None = Field(
        default=None,
        gt=0
    )

    category_id: uuid.UUID | None = None


class BookResponse(BaseModel):
    id: uuid.UUID
    title: str
    author: str
    isbn: str
    quantity: int
    available_quantity: int
    category_id: uuid.UUID
    category: CategoryResponse
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)