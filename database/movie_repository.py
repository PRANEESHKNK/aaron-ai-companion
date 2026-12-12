
from database.db import get_connection


def save_movie(movie):
    conn = get_connection()

    try:
        conn.execute("""
            INSERT INTO movies (
                tmdb_id,
                title,
                release_date,
                overview,
                poster_path,
                genre
            )
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(tmdb_id) DO UPDATE SET
                title = excluded.title,
                release_date = excluded.release_date,
                overview = excluded.overview,
                poster_path = excluded.poster_path,
                genre = excluded.genre
        """, (
            movie["id"],
            movie["title"],
            movie.get("release_date"),
            movie.get("overview"),
            movie.get("poster_path"),
            ", ".join(map(str, movie.get("genre_ids", [])))
        ))

        conn.commit()
        return True

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def get_saved_movies():
    conn = get_connection()

    try:
        return conn.execute("""
            SELECT * FROM movies
            ORDER BY created_at DESC
        """).fetchall()

    finally:
        conn.close()

def add_to_watchlist(tmdb_id):
    conn = get_connection()

    try:
        conn.execute("""
            INSERT OR IGNORE INTO watchlist (tmdb_id)
            VALUES (?)
        """, (tmdb_id,))

        conn.commit()
        return True

    finally:
        conn.close()


def remove_from_watchlist(tmdb_id):
    conn = get_connection()

    try:
        conn.execute("""
            DELETE FROM watchlist
            WHERE tmdb_id = ?
        """, (tmdb_id,))

        conn.commit()
        return True

    finally:
        conn.close()


def get_watchlist():
    conn = get_connection()

    try:
        return conn.execute("""
            SELECT movies.*
            FROM movies
            INNER JOIN watchlist
                ON movies.tmdb_id = watchlist.tmdb_id
            ORDER BY watchlist.added_at DESC
        """).fetchall()

    finally:
        conn.close()

def mark_as_watched(tmdb_id, rating=None, review=None):
    conn = get_connection()

    try:
        conn.execute("""
            INSERT INTO watched_movies (tmdb_id, rating, review)
            VALUES (?, ?, ?)
            ON CONFLICT(tmdb_id) DO UPDATE SET
                rating = excluded.rating,
                review = excluded.review,
                watched_at = CURRENT_TIMESTAMP
        """, (tmdb_id, rating, review))

        conn.commit()
        return True

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def get_watched_movies():
    conn = get_connection()

    try:
        return conn.execute("""
            SELECT movies.*, watched_movies.rating,
                   watched_movies.review,
                   watched_movies.watched_at
            FROM movies
            INNER JOIN watched_movies
                ON movies.tmdb_id = watched_movies.tmdb_id
            ORDER BY watched_movies.watched_at DESC
        """).fetchall()

    finally:
        conn.close()



