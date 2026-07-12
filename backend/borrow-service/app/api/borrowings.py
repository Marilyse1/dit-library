from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import require_admin
from app.schemas.borrowing import (
    BorrowingCreate,
    BorrowingResponse,
    BorrowingReturn
)
from app.services.borrowing_service import (
    BorrowingService
)


router = APIRouter(
    prefix="/borrow",
    tags=["Borrowings"]
)


@router.get(
    "/",
    response_model=list[BorrowingResponse]
)
def get_active_borrowings(
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return BorrowingService.get_active(db)


@router.get(
    "/history",
    response_model=list[BorrowingResponse]
)
def get_borrowing_history(
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return BorrowingService.get_history(db)


@router.get(
    "/overdue",
    response_model=list[BorrowingResponse]
)
def get_overdue_borrowings(
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return BorrowingService.get_overdue(db)


@router.get(
    "/user/{user_id}",
    response_model=list[BorrowingResponse]
)
def get_user_borrowings(
    user_id: UUID,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return BorrowingService.get_by_user(
        user_id,
        db
    )


@router.get(
    "/book/{book_id}",
    response_model=list[BorrowingResponse]
)
def get_book_borrowings(
    book_id: UUID,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return BorrowingService.get_by_book(
        book_id,
        db
    )


@router.get(
    "/{borrowing_id}",
    response_model=BorrowingResponse
)
def get_borrowing(
    borrowing_id: UUID,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    borrowing = BorrowingService.get_by_id(
        borrowing_id,
        db
    )

    if not borrowing:
        raise HTTPException(
            status_code=404,
            detail="Borrowing not found"
        )

    return borrowing


@router.post(
    "/",
    response_model=BorrowingResponse,
    status_code=201
)
def create_borrowing(
    borrowing: BorrowingCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        return BorrowingService.create(
            data=borrowing,
            borrowed_by=UUID(
                current_admin["id"]
            ),
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.put(
    "/{borrowing_id}/return",
    response_model=BorrowingResponse
)
def return_book(
    borrowing_id: UUID,
    return_data: BorrowingReturn,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        borrowing = BorrowingService.return_book(
            borrowing_id=borrowing_id,
            data=return_data,
            returned_by=UUID(
                current_admin["id"]
            ),
            db=db
        )

        if not borrowing:
            raise HTTPException(
                status_code=404,
                detail="Borrowing not found"
            )

        return borrowing

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )