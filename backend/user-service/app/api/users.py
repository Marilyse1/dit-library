from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import require_admin
from app.models.user import User
from app.schemas.user import (
    AdminPasswordReset,
    UserCreate,
    UserResponse,
    UserUpdate
)
from app.services.user_service import UserService


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get(
    "/",
    response_model=list[UserResponse]
)
def get_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_admin
    )
):
    return UserService.get_all(db)


@router.post(
    "/",
    response_model=UserResponse,
    status_code=201
)
def create_user(
    user: UserCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_admin
    )
):
    try:
        return UserService.create(
            user,
            db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.put(
    "/{user_id}/reset-password"
)
def reset_user_password(
    user_id: UUID,
    password_data: AdminPasswordReset,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_admin
    )
):
    user = UserService.reset_password(
        user_id=user_id,
        password_data=password_data,
        db=db
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "message": (
            "Mot de passe réinitialisé "
            "avec succès"
        )
    }


@router.get(
    "/{user_id}",
    response_model=UserResponse
)
def get_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_admin
    )
):
    user = UserService.get_by_id(
        user_id,
        db
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user


@router.put(
    "/{user_id}",
    response_model=UserResponse
)
def update_user(
    user_id: UUID,
    user: UserUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_admin
    )
):
    try:
        updated_user = UserService.update(
            user_id,
            user,
            db
        )

        if not updated_user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        return updated_user

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.delete("/{user_id}")
def delete_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_admin
    )
):
    if current_admin.id == user_id:
        raise HTTPException(
            status_code=400,
            detail=(
                "Vous ne pouvez pas supprimer "
                "votre propre compte"
            )
        )

    deleted = UserService.delete(
        user_id,
        db
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "message": (
            "User deleted successfully"
        )
    }