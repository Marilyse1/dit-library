from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.models.book import Book
from app.models.category import Category
from app.schemas.book import BookCreate, BookUpdate


class BookService:

    @staticmethod
    def get_all(db: Session):
        return db.query(Book).options(
            joinedload(Book.category)
        ).all()

    @staticmethod
    def get_by_id(book_id, db: Session):
        return db.query(Book).options(
            joinedload(Book.category)
        ).filter(
            Book.id == book_id
        ).first()

    @staticmethod
    def search(query: str, db: Session):
        return db.query(Book).join(
            Category
        ).options(
            joinedload(Book.category)
        ).filter(
            or_(
                Book.title.ilike(f"%{query}%"),
                Book.author.ilike(f"%{query}%"),
                Book.isbn.ilike(f"%{query}%"),
                Category.name.ilike(f"%{query}%")
            )
        ).all()

    @staticmethod
    def isbn_exists(isbn: str, db: Session):
        return db.query(Book).filter(
            Book.isbn == isbn
        ).first()

    @staticmethod
    def category_exists(category_id, db: Session):
        return db.query(Category).filter(
            Category.id == category_id
        ).first()

    @staticmethod
    def create(book: BookCreate, db: Session):
        if BookService.isbn_exists(book.isbn, db):
            raise ValueError("ISBN already exists")

        if not BookService.category_exists(book.category_id, db):
            raise ValueError("Category not found")

        db_book = Book(
            title=book.title,
            author=book.author,
            isbn=book.isbn,
            quantity=book.quantity,
            available_quantity=book.quantity,
            category_id=book.category_id
        )

        db.add(db_book)
        db.commit()
        db.refresh(db_book)

        return BookService.get_by_id(db_book.id, db)

    @staticmethod
    def update(book_id, book: BookUpdate, db: Session):
        db_book = db.query(Book).filter(
            Book.id == book_id
        ).first()

        if not db_book:
            return None

        data = book.model_dump(exclude_unset=True)

        borrowed_quantity = (
            db_book.quantity - db_book.available_quantity
        )

        if "isbn" in data:
            existing_book = db.query(Book).filter(
                Book.isbn == data["isbn"],
                Book.id != book_id
            ).first()

            if existing_book:
                raise ValueError("ISBN already exists")

        if "category_id" in data:
            if not BookService.category_exists(
                data["category_id"],
                db
            ):
                raise ValueError("Category not found")

        if "quantity" in data:
            if data["quantity"] < borrowed_quantity:
                raise ValueError(
                    "Quantity cannot be lower than borrowed copies"
                )

        for key, value in data.items():
            setattr(db_book, key, value)

        if "quantity" in data:
            db_book.available_quantity = (
                data["quantity"] - borrowed_quantity
            )

        db.commit()
        db.refresh(db_book)

        return BookService.get_by_id(book_id, db)

    @staticmethod
    def delete(book_id, db: Session):
        db_book = db.query(Book).filter(
            Book.id == book_id
        ).first()

        if not db_book:
            return False

        if db_book.available_quantity < db_book.quantity:
            raise ValueError(
                "This book cannot be deleted because copies are borrowed"
            )

        db.delete(db_book)
        db.commit()

        return True