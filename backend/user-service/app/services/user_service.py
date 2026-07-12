from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.user import User
from app.schemas.user import (
    AdminPasswordReset,
    UserCreate,
    UserUpdate
)


class UserService:

    @staticmethod
    def get_all(db: Session):
        return db.query(User).order_by(
            User.created_at.desc()
        ).all()

    @staticmethod
    def get_by_id(user_id, db: Session):
        return db.query(User).filter(
            User.id == user_id
        ).first()

    @staticmethod
    def get_by_email(
        email: str,
        db: Session
    ):
        return db.query(User).filter(
            User.email == email
        ).first()

    @staticmethod
    def create(
        user: UserCreate,
        db: Session
    ):
        if UserService.get_by_email(
            user.email,
            db
        ):
            raise ValueError(
                "Email already exists"
            )

        phone_exists = db.query(User).filter(
            User.phone == user.phone
        ).first()

        if phone_exists:
            raise ValueError(
                "Phone already exists"
            )

        db_user = User(
            first_name=user.first_name,
            last_name=user.last_name,
            email=user.email,
            phone=user.phone,
            password_hash=hash_password(
                user.password
            ),
            role=user.role,
            is_active=True
        )

        db.add(db_user)
        db.commit()
        db.refresh(db_user)

        return db_user

    @staticmethod
    def update(
        user_id,
        user: UserUpdate,
        db: Session
    ):
        db_user = UserService.get_by_id(
            user_id,
            db
        )

        if not db_user:
            return None

        data = user.model_dump(
            exclude_unset=True
        )

        if "email" in data:
            existing = db.query(User).filter(
                User.email == data["email"],
                User.id != user_id
            ).first()

            if existing:
                raise ValueError(
                    "Email already exists"
                )

        if "phone" in data:
            existing = db.query(User).filter(
                User.phone == data["phone"],
                User.id != user_id
            ).first()

            if existing:
                raise ValueError(
                    "Phone already exists"
                )

        for key, value in data.items():
            setattr(
                db_user,
                key,
                value
            )

        db.commit()
        db.refresh(db_user)

        return db_user

    @staticmethod
    def reset_password(
        user_id,
        password_data: AdminPasswordReset,
        db: Session
    ):
        db_user = UserService.get_by_id(
            user_id,
            db
        )

        if not db_user:
            return None

        db_user.password_hash = hash_password(
            password_data.new_password
        )

        db.commit()
        db.refresh(db_user)

        return db_user

    @staticmethod
    def delete(
        user_id,
        db: Session
    ):
        db_user = UserService.get_by_id(
            user_id,
            db
        )

        if not db_user:
            return False

        db.delete(db_user)
        db.commit()

        return True