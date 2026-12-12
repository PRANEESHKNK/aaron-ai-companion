
import json

from database.db import get_connection


def save_book(book):
    conn = get_connection()

    try:
        conn.execute("""
            INSERT INTO books (
                open_library_key,
                title,
                authors,
                cover_id,
                first_publish_year,
                subjects
            )
            VALUES (?, ?, ?, ?, ?, ?)

            ON CONFLICT(open_library_key) DO UPDATE SET
                title = excluded.title,
                authors = excluded.authors,
                cover_id = excluded.cover_id,
                first_publish_year = excluded.first_publish_year,
                subjects = excluded.subjects
        """, (
            book["open_library_key"],
            book["title"],
            json.dumps(book.get("authors", [])),
            book.get("cover_id"),
            book.get("first_publish_year"),
            json.dumps(book.get("subjects", []))
        ))

        conn.commit()

        result = conn.execute("""
            SELECT id FROM books
            WHERE open_library_key = ?
        """, (book["open_library_key"],)).fetchone()

        return result[0] if result else None

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def add_to_reading_list(book_id):
    conn = get_connection()

    try:
        conn.execute("""
            INSERT OR IGNORE INTO reading_list (book_id)
            VALUES (?)
        """, (book_id,))

        conn.commit()
        return True

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def get_reading_list():
    conn = get_connection()

    try:
        rows = conn.execute("""
            SELECT
                books.*,
                reading_list.status,
                reading_list.rating,
                reading_list.review,
                reading_list.added_at,
                reading_list.updated_at
            FROM reading_list
            INNER JOIN books
                ON books.id = reading_list.book_id
            ORDER BY reading_list.added_at DESC
        """).fetchall()

        results = []

        for row in rows:
            book = {
                "id": row[0],
                "open_library_key": row[1],
                "title": row[2],
                "authors": json.loads(row[3] or "[]"),
                "cover_id": row[4],
                "first_publish_year": row[5],
                "subjects": json.loads(row[6] or "[]"),
                "created_at": row[7],
                "status": row[8],
                "rating": row[9],
                "review": row[10],
                "added_at": row[11],
                "updated_at": row[12]
            }

            results.append(book)

        return results

    finally:
        conn.close()
def update_reading_status(book_id, status):
    allowed_statuses = {
        "Want to Read",
        "Currently Reading",
        "Completed"
    }

    if status not in allowed_statuses:
        raise ValueError("Invalid reading status")

    conn = get_connection()

    try:
        cursor = conn.execute("""
            UPDATE reading_list
            SET status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE book_id = ?
        """, (status, book_id))

        conn.commit()
        return cursor.rowcount > 0

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def update_book_review(book_id, rating=None, review=None):
    if rating is not None and not 0 <= rating <= 5:
        raise ValueError("Rating must be between 0 and 5")

    conn = get_connection()

    try:
        cursor = conn.execute("""
            UPDATE reading_list
            SET rating = ?,
                review = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE book_id = ?
        """, (rating, review, book_id))

        conn.commit()
        return cursor.rowcount > 0

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def remove_from_reading_list(book_id):
    conn = get_connection()

    try:
        cursor = conn.execute("""
            DELETE FROM reading_list
            WHERE book_id = ?
        """, (book_id,))

        conn.commit()
        return cursor.rowcount > 0

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()
