from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.auth import (
    PasswordChange,
    ProfileUpdate,
    TokenResponse
)
from app.schemas.user import UserResponse
from app.services.auth_service import AuthService


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    try:
        return AuthService.authenticate(
            email=form_data.username,
            password=form_data.password,
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=401,
            detail=str(error),
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )


@router.get(
    "/me",
    response_model=UserResponse
)
def get_me(
    current_user: User = Depends(
        get_current_user
    )
):
    return current_user


@router.put(
    "/me",
    response_model=UserResponse
)
def update_my_profile(
    profile: ProfileUpdate,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db)
):
    try:
        return AuthService.update_profile(
            current_user=current_user,
            profile=profile,
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.put(
    "/change-password"
)
def change_my_password(
    password_data: PasswordChange,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db)
):
    try:
        return AuthService.change_password(
            current_user=current_user,
            password_data=password_data,
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )