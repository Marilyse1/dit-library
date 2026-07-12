from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.models.user import User
from app.enums.user_role import UserRole
from app.core.security import hash_password


def create_admin(db: Session):

    admin = db.query(User).filter(
        User.role == UserRole.ADMIN
    ).first()

    if admin:
        print("✅ Un administrateur existe déjà.")
        return

    admin = User(
        first_name="Admin",
        last_name="DIT",
        email="admin@dit.sn",
        phone="+221770000000",
        password_hash=hash_password("Admin123!"),
        role=UserRole.ADMIN,
        is_active=True
    )

    db.add(admin)
    db.commit()

    print("=" * 60)
    print("✅ Administrateur créé avec succès")
    print()
    print("Email    : admin@dit.sn")
    print("Password : Admin123!")
    print("=" * 60)


if __name__ == "__main__":

    db = SessionLocal()

    try:
        create_admin(db)
    finally:
        db.close()