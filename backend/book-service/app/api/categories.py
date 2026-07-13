from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import require_admin
from app.schemas.category import (
    CategoryCreate,
    CategoryResponse,
    CategoryUpdate
)
from app.services.category_service import CategoryService


router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)


@router.get(
    "/",
    response_model=list[CategoryResponse]
)
def get_categories(
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    return CategoryService.get_all(db)


@router.get(
    "/{category_id}",
    response_model=CategoryResponse
)
def get_category(
    category_id: UUID,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    category = CategoryService.get_by_id(
        category_id,
        db
    )

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return category


@router.post(
    "/",
    response_model=CategoryResponse,
    status_code=201
)
def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        return CategoryService.create(
            category,
            db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.put(
    "/{category_id}",
    response_model=CategoryResponse
)
def update_category(
    category_id: UUID,
    category: CategoryUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        updated_category = CategoryService.update(
            category_id,
            category,
            db
        )

        if not updated_category:
            raise HTTPException(
                status_code=404,
                detail="Category not found"
            )

        return updated_category

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.delete("/{category_id}")
def delete_category(
    category_id: UUID,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    try:
        deleted = CategoryService.delete(
            category_id,
            db
        )

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Category not found"
            )

        return {
            "message": "Category deleted successfully"
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
