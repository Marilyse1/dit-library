from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import require_admin
from app.schemas.book import (
    BookCreate,
    BookResponse,
    BookUpdate
)
from app.services.book_service import BookService


router = APIRouter(
    prefix="/books",
    tags=["Books"]
)


@router.get(
    "/",
    response_model=list[BookResponse]
)
def get_books(
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return BookService.get_all(db)


@router.get(
    "/search",
    response_model=list[BookResponse]
)
def search_books(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return BookService.search(q, db)


@router.get(
    "/{book_id}",
    response_model=BookResponse
)
def get_book(
    book_id: UUID,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    book = BookService.get_by_id(
        book_id,
        db
    )

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    return book


@router.post(
    "/",
    response_model=BookResponse,
    status_code=201
)
def create_book(
    book: BookCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        return BookService.create(
            book,
            db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.put(
    "/{book_id}",
    response_model=BookResponse
)
def update_book(
    book_id: UUID,
    book: BookUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        updated_book = BookService.update(
            book_id,
            book,
            db
        )

        if not updated_book:
            raise HTTPException(
                status_code=404,
                detail="Book not found"
            )

        return updated_book

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.delete("/{book_id}")
def delete_book(
    book_id: UUID,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        deleted = BookService.delete(
            book_id,
            db
        )

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Book not found"
            )

        return {
            "message": "Book deleted successfully"
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
