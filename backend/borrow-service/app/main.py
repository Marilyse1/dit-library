from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.borrowings import router as borrowing_router
from app.database.base import Base
from app.database.session import engine
from app.models.borrowing import Borrowing


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="DIT Library - Borrow Service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(borrowing_router)


@app.get("/")
def root():
    return {
        "message": "DIT Library Borrow Service"
    }