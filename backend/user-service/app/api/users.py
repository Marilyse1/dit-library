from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.user import UserCreate, UserResponse, UserUpdate
from app.services.user_service import UserService

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get("/", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)):
    return UserService.get_all(db)


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: UUID, db: Session = Depends(get_db)):

    user = UserService.get_by_id(user_id, db)

    if not user:
        raise HTTPException(404, "User not found")

    return user


@router.post("/", response_model=UserResponse, status_code=201)
def create_user(user: UserCreate, db: Session = Depends(get_db)):

    try:
        return UserService.create(user, db)

    except ValueError as e:
        raise HTTPException(400, str(e))


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: UUID,
    user: UserUpdate,
    db: Session = Depends(get_db)
):

    try:
        updated = UserService.update(user_id, user, db)

        if not updated:
            raise HTTPException(404, "User not found")

        return updated

    except ValueError as e:
        raise HTTPException(400, str(e))


@router.delete("/{user_id}")
def delete_user(user_id: UUID, db: Session = Depends(get_db)):

    deleted = UserService.delete(user_id, db)

    if not deleted:
        raise HTTPException(404, "User not found")

    return {
        "message": "User deleted successfully"
    }