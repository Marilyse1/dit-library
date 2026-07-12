from datetime import datetime, timedelta

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.enums.borrow_status import BorrowStatus
from app.models.borrowing import Borrowing
from app.schemas.borrowing import (
    BorrowingCreate,
    BorrowingReturn
)


class BorrowingService:

    @staticmethod
    def get_user(user_id, db: Session):
        query = text("""
            SELECT id, first_name, last_name, role, is_active
            FROM users
            WHERE id = :user_id
        """)

        return db.execute(
            query,
            {"user_id": str(user_id)}
        ).mappings().first()

    @staticmethod
    def get_book(
        book_id,
        db: Session,
        lock: bool = False
    ):
        lock_clause = " FOR UPDATE" if lock else ""

        query = text(f"""
            SELECT id, title, quantity, available_quantity
            FROM books
            WHERE id = :book_id
            {lock_clause}
        """)

        return db.execute(
            query,
            {"book_id": str(book_id)}
        ).mappings().first()

    @staticmethod
    def verify_active_user(
        user_id,
        db: Session
    ):
        user = BorrowingService.get_user(
            user_id,
            db
        )

        if not user:
            raise ValueError("User not found")

        if not user["is_active"]:
            raise ValueError(
                "This user account is inactive"
            )

        return user

    @staticmethod
    def update_overdue_statuses(
        db: Session
    ):
        db.query(Borrowing).filter(
            Borrowing.return_date.is_(None),
            Borrowing.due_date < datetime.utcnow(),
            Borrowing.status == BorrowStatus.BORROWED
        ).update(
            {
                "status": BorrowStatus.OVERDUE
            },
            synchronize_session=False
        )

        db.commit()

    @staticmethod
    def get_active(db: Session):
        BorrowingService.update_overdue_statuses(
            db
        )

        return db.query(Borrowing).filter(
            Borrowing.status.in_([
                BorrowStatus.BORROWED,
                BorrowStatus.OVERDUE
            ])
        ).order_by(
            Borrowing.borrow_date.desc()
        ).all()

    @staticmethod
    def get_history(db: Session):
        BorrowingService.update_overdue_statuses(
            db
        )

        return db.query(Borrowing).order_by(
            Borrowing.borrow_date.desc()
        ).all()

    @staticmethod
    def get_by_id(
        borrowing_id,
        db: Session
    ):
        BorrowingService.update_overdue_statuses(
            db
        )

        return db.query(Borrowing).filter(
            Borrowing.id == borrowing_id
        ).first()

    @staticmethod
    def get_by_user(
        user_id,
        db: Session
    ):
        BorrowingService.update_overdue_statuses(
            db
        )

        return db.query(Borrowing).filter(
            Borrowing.user_id == user_id
        ).order_by(
            Borrowing.borrow_date.desc()
        ).all()

    @staticmethod
    def get_by_book(
        book_id,
        db: Session
    ):
        BorrowingService.update_overdue_statuses(
            db
        )

        return db.query(Borrowing).filter(
            Borrowing.book_id == book_id
        ).order_by(
            Borrowing.borrow_date.desc()
        ).all()

    @staticmethod
    def get_overdue(db: Session):
        BorrowingService.update_overdue_statuses(
            db
        )

        return db.query(Borrowing).filter(
            Borrowing.status == BorrowStatus.OVERDUE
        ).order_by(
            Borrowing.due_date
        ).all()

    @staticmethod
    def create(
        data: BorrowingCreate,
        borrowed_by,
        db: Session
    ):
        try:
            BorrowingService.verify_active_user(
                data.user_id,
                db
            )

            book = BorrowingService.get_book(
                data.book_id,
                db,
                lock=True
            )

            if not book:
                raise ValueError("Book not found")

            if book["available_quantity"] <= 0:
                raise ValueError(
                    "No copy of this book is currently available"
                )

            existing_borrowing = db.query(
                Borrowing
            ).filter(
                Borrowing.user_id == data.user_id,
                Borrowing.book_id == data.book_id,
                Borrowing.return_date.is_(None)
            ).first()

            if existing_borrowing:
                raise ValueError(
                    "This user already has an active borrowing for this book"
                )

            borrow_date = datetime.utcnow()

            borrowing = Borrowing(
                user_id=data.user_id,
                book_id=data.book_id,
                borrowed_by=borrowed_by,
                borrow_date=borrow_date,
                due_date=borrow_date + timedelta(
                    days=data.loan_days
                ),
                status=BorrowStatus.BORROWED,
                remarks=data.remarks
            )

            db.add(borrowing)

            db.execute(
                text("""
                    UPDATE books
                    SET available_quantity =
                        available_quantity - 1
                    WHERE id = :book_id
                      AND available_quantity > 0
                """),
                {
                    "book_id": str(data.book_id)
                }
            )

            db.commit()
            db.refresh(borrowing)

            return borrowing

        except Exception:
            db.rollback()
            raise

    @staticmethod
    def return_book(
        borrowing_id,
        data: BorrowingReturn,
        returned_by,
        db: Session
    ):
        try:
            borrowing = db.query(
                Borrowing
            ).filter(
                Borrowing.id == borrowing_id
            ).with_for_update().first()

            if not borrowing:
                return None

            if borrowing.return_date is not None:
                raise ValueError(
                    "This book has already been returned"
                )

            book = BorrowingService.get_book(
                borrowing.book_id,
                db,
                lock=True
            )

            if not book:
                raise ValueError("Book not found")

            borrowing.returned_by = returned_by
            borrowing.return_date = datetime.utcnow()
            borrowing.status = BorrowStatus.RETURNED

            if data.remarks is not None:
                if borrowing.remarks:
                    borrowing.remarks = (
                        f"{borrowing.remarks} | "
                        f"Return: {data.remarks}"
                    )
                else:
                    borrowing.remarks = (
                        data.remarks
                    )

            db.execute(
                text("""
                    UPDATE books
                    SET available_quantity =
                        available_quantity + 1
                    WHERE id = :book_id
                      AND available_quantity < quantity
                """),
                {
                    "book_id": str(
                        borrowing.book_id
                    )
                }
            )

            db.commit()
            db.refresh(borrowing)

            return borrowing

        except Exception:
            db.rollback()
            raise