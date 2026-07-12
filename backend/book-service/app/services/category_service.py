from sqlalchemy.orm import Session

from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate


class CategoryService:

    @staticmethod
    def get_all(db: Session):
        return db.query(Category).order_by(Category.name).all()

    @staticmethod
    def get_by_id(category_id, db: Session):
        return db.query(Category).filter(
            Category.id == category_id
        ).first()

    @staticmethod
    def get_by_name(name: str, db: Session):
        return db.query(Category).filter(
            Category.name.ilike(name)
        ).first()

    @staticmethod
    def create(category: CategoryCreate, db: Session):
        if CategoryService.get_by_name(category.name, db):
            raise ValueError("Category already exists")

        db_category = Category(
            name=category.name,
            description=category.description
        )

        db.add(db_category)
        db.commit()
        db.refresh(db_category)

        return db_category

    @staticmethod
    def update(category_id, category: CategoryUpdate, db: Session):
        db_category = CategoryService.get_by_id(category_id, db)

        if not db_category:
            return None

        data = category.model_dump(exclude_unset=True)

        if "name" in data:
            existing_category = db.query(Category).filter(
                Category.name.ilike(data["name"]),
                Category.id != category_id
            ).first()

            if existing_category:
                raise ValueError("Category already exists")

        for key, value in data.items():
            setattr(db_category, key, value)

        db.commit()
        db.refresh(db_category)

        return db_category

    @staticmethod
    def delete(category_id, db: Session):
        db_category = CategoryService.get_by_id(category_id, db)

        if not db_category:
            return False

        if db_category.books:
            raise ValueError(
                "This category cannot be deleted because books are attached to it"
            )

        db.delete(db_category)
        db.commit()

        return True