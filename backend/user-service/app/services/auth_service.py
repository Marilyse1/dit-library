from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password
)
from app.enums.user_role import UserRole
from app.models.user import User
from app.schemas.auth import (
    PasswordChange,
    ProfileUpdate
)
from app.services.user_service import UserService


class AuthService:

    @staticmethod
    def authenticate(
        email: str,
        password: str,
        db: Session
    ):
        user = UserService.get_by_email(
            email,
            db
        )

        if not user:
            raise ValueError(
                "Email ou mot de passe incorrect"
            )

        if not user.is_active:
            raise ValueError(
                "Ce compte utilisateur est inactif"
            )

        if not verify_password(
            password,
            user.password_hash
        ):
            raise ValueError(
                "Email ou mot de passe incorrect"
            )

        if user.role != UserRole.ADMIN:
            raise ValueError(
                "Seul un administrateur peut se connecter"
            )

        token = create_access_token(
            subject=str(user.id),
            role=user.role.value
        )

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user
        }

    @staticmethod
    def update_profile(
        current_user: User,
        profile: ProfileUpdate,
        db: Session
    ):
        data = profile.model_dump(
            exclude_unset=True
        )

        if "email" in data:
            existing_user = db.query(User).filter(
                User.email == data["email"],
                User.id != current_user.id
            ).first()

            if existing_user:
                raise ValueError(
                    "Email already exists"
                )

        if "phone" in data:
            existing_user = db.query(User).filter(
                User.phone == data["phone"],
                User.id != current_user.id
            ).first()

            if existing_user:
                raise ValueError(
                    "Phone already exists"
                )

        for key, value in data.items():
            setattr(
                current_user,
                key,
                value
            )

        db.commit()
        db.refresh(current_user)

        return current_user

    @staticmethod
    def change_password(
        current_user: User,
        password_data: PasswordChange,
        db: Session
    ):
        if not verify_password(
            password_data.current_password,
            current_user.password_hash
        ):
            raise ValueError(
                "Le mot de passe actuel est incorrect"
            )

        if (
            password_data.current_password
            == password_data.new_password
        ):
            raise ValueError(
                "Le nouveau mot de passe doit être différent de l'ancien"
            )

        current_user.password_hash = hash_password(
            password_data.new_password
        )

        db.commit()
        db.refresh(current_user)

        return {
            "message": "Mot de passe modifié avec succès"
        }