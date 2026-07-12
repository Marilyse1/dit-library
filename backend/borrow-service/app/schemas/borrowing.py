import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.enums.borrow_status import BorrowStatus


class BorrowingCreate(BaseModel):
    user_id: uuid.UUID
    book_id: uuid.UUID
    borrowed_by: uuid.UUID

    loan_days: int = Field(
        default=14,
        ge=1,
        le=60
    )

    remarks: str | None = Field(
        default=None,
        max_length=500
    )


class BorrowingReturn(BaseModel):
    returned_by: uuid.UUID

    remarks: str | None = Field(
        default=None,
        max_length=500
    )


class BorrowingResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    book_id: uuid.UUID
    borrowed_by: uuid.UUID
    returned_by: uuid.UUID | None
    borrow_date: datetime
    due_date: datetime
    return_date: datetime | None
    status: BorrowStatus
    remarks: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)