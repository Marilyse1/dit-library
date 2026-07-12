from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate


class UserService:

    @staticmethod
    def get_all(db: Session):
        return db.query(User).all()

    @staticmethod
    def get_by_id(user_id, db: Session):
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def create(user: UserCreate, db: Session):

        if db.query(User).filter(User.email == user.email).first():
            raise ValueError("Email already exists")

        if db.query(User).filter(User.phone == user.phone).first():
            raise ValueError("Phone already exists")

        db_user = User(**user.model_dump())

        db.add(db_user)
        db.commit()
        db.refresh(db_user)

        return db_user

    @staticmethod
    def update(user_id, user: UserUpdate, db: Session):

        db_user = db.query(User).filter(User.id == user_id).first()

        if not db_user:
            return None

        data = user.model_dump(exclude_unset=True)

        if "email" in data:
            existing = db.query(User).filter(
                User.email == data["email"],
                User.id != user_id
            ).first()

            if existing:
                raise ValueError("Email already exists")

        if "phone" in data:
            existing = db.query(User).filter(
                User.phone == data["phone"],
                User.id != user_id
            ).first()

            if existing:
                raise ValueError("Phone already exists")

        for key, value in data.items():
            setattr(db_user, key, value)

        db.commit()
        db.refresh(db_user)

        return db_user

    @staticmethod
    def delete(user_id, db: Session):

        db_user = db.query(User).filter(User.id == user_id).first()

        if not db_user:
            return False

        db.delete(db_user)
        db.commit()

        return True
    