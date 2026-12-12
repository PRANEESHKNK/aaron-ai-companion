
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from requests.exceptions import RequestException

from api.auth import require_authentication

from services.book_service import (
    search_books,
    get_book_details
)

from database.book_repository import (
    save_book,
    add_to_reading_list,
    get_reading_list,
    update_reading_status,
    update_book_review,
    remove_from_reading_list
)


router = APIRouter(
    prefix="/books",
    tags=["Book Corner"],
    dependencies=[Depends(require_authentication)]
)


# REQUEST MODELS

class BookRequest(BaseModel):
    open_library_key: str
    title: str
    authors: list[str] = Field(default_factory=list)

    cover_id: int | None = None
    first_publish_year: int | None = None
    subjects: list[str] = Field(default_factory=list)


class StatusRequest(BaseModel):
    status: str


class ReviewRequest(BaseModel):
    rating: float | None = Field(default=None, ge=0, le=5)
    review: str | None = None


# SEARCH BOOKS

@router.get("/search")
def search_book_catalog(
    query: str = Query(min_length=1, max_length=150),
    page: int = Query(default=1, ge=1)
):
    try:
        books = search_books(query, page)

        return {
            "total_results": len(books),
            "books": books
        }

    except RequestException:
        raise HTTPException(
            status_code=503,
            detail="Book search service is unavailable."
        )

# BOOK DETAILS

@router.get("/details")
def book_details(
    key: str = Query(min_length=1, max_length=200)
):
    try:
        details = get_book_details(key)

        return details

    except ValueError as error:
        raise HTTPException(400, str(error))

    except RequestException:
        raise HTTPException(
            status_code=503,
            detail="Book details service is unavailable."
        )


# VIEW READING LIST

@router.get("/reading-list")
def view_reading_list():
    return {
        "reading_list": get_reading_list()
    }


# ADD BOOK TO READING LIST

@router.post("/reading-list")
def add_book(data: BookRequest):

    try:
        book_id = save_book(data.model_dump())

        if book_id is None:
            raise HTTPException(
                status_code=500,
                detail="Unable to save book."
            )

        add_to_reading_list(book_id)

        return {
            "message": "Book added to reading list.",
            "book_id": book_id
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to add book to reading list."
        )


# UPDATE READING STATUS

@router.patch("/reading-list/{book_id}/status")
def change_reading_status(
    book_id: int,
    data: StatusRequest
):

    if book_id <= 0:
        raise HTTPException(400, "Invalid book ID.")

    try:
        updated = update_reading_status(
            book_id,
            data.status
        )

        if not updated:
            raise HTTPException(404, "Book not found in reading list.")

        return {"message": "Reading status updated."}

    except ValueError as error:
        raise HTTPException(400, str(error))


# UPDATE RATING AND REVIEW

@router.patch("/reading-list/{book_id}/review")
def save_review(
    book_id: int,
    data: ReviewRequest
):

    if book_id <= 0:
        raise HTTPException(400, "Invalid book ID.")

    updated = update_book_review(
        book_id,
        data.rating,
        data.review
    )

    if not updated:
        raise HTTPException(404, "Book not found in reading list.")

    return {"message": "Book review updated."}


# REMOVE BOOK

@router.delete("/reading-list/{book_id}")
def delete_book(book_id: int):

    if book_id <= 0:
        raise HTTPException(400, "Invalid book ID.")

    removed = remove_from_reading_list(book_id)

    if not removed:
        raise HTTPException(404, "Book not found in reading list.")

    return {"message": "Book removed from reading list."}
