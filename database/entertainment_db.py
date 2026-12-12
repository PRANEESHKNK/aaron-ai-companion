
from database.db import get_connection


def create_entertainment_tables():

    conn = get_connection()

    try:
        # Enable foreign key constraints
        conn.execute("PRAGMA foreign_keys = ON")

        # 1. Songs
        conn.execute("""
            CREATE TABLE IF NOT EXISTS songs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                artist TEXT,
                album TEXT,
                language TEXT,
                genre TEXT,
                spotify_url TEXT,
                youtube_music_url TEXT,
                is_favorite INTEGER DEFAULT 0
                    CHECK(is_favorite IN (0, 1)),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(title, artist)
            )
        """)

        # 2. Music playlists
        conn.execute("""
            CREATE TABLE IF NOT EXISTS playlists (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 3. Songs inside playlists
        conn.execute("""
            CREATE TABLE IF NOT EXISTS playlist_songs (
                playlist_id INTEGER NOT NULL,
                song_id INTEGER NOT NULL,
                added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                PRIMARY KEY (playlist_id, song_id),

                FOREIGN KEY (playlist_id)
                    REFERENCES playlists(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (song_id)
                    REFERENCES songs(id)
                    ON DELETE CASCADE
            )
        """)

        # 4. Movies
        conn.execute("""
            CREATE TABLE IF NOT EXISTS movies (
                tmdb_id INTEGER PRIMARY KEY,
                title TEXT NOT NULL,
                release_date TEXT,
                overview TEXT,
                poster_path TEXT,
                genre TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 5. Movie watchlist
        conn.execute("""
            CREATE TABLE IF NOT EXISTS watchlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tmdb_id INTEGER NOT NULL UNIQUE,
                added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (tmdb_id)
                    REFERENCES movies(tmdb_id)
                    ON DELETE CASCADE
            )
        """)

        # 6. Watched movies and reviews
        conn.execute("""
            CREATE TABLE IF NOT EXISTS watched_movies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tmdb_id INTEGER NOT NULL UNIQUE,
                rating REAL CHECK(
                    rating IS NULL OR rating BETWEEN 0 AND 10
                ),
                review TEXT,
                watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (tmdb_id)
                    REFERENCES movies(tmdb_id)
                    ON DELETE CASCADE
            )
        """)

        # 7. Entertainment preferences
        # Only save preferences Akshaya explicitly provides.
        conn.execute("""
            CREATE TABLE IF NOT EXISTS entertainment_preferences (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                preference TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(category, preference)
            )
        """)

        # 8. Books
        conn.execute("""
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                open_library_key TEXT NOT NULL UNIQUE,
                title TEXT NOT NULL,
                authors TEXT,
                cover_id INTEGER,
                first_publish_year INTEGER,
                subjects TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 9. Personal reading list
        conn.execute("""
            CREATE TABLE IF NOT EXISTS reading_list (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                book_id INTEGER NOT NULL UNIQUE,

                status TEXT NOT NULL DEFAULT 'Want to Read'
                    CHECK(status IN (
                        'Want to Read',
                        'Currently Reading',
                        'Completed'
                    )),

                rating REAL CHECK(
                    rating IS NULL OR rating BETWEEN 0 AND 5
                ),

                review TEXT,

                added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (book_id)
                    REFERENCES books(id)
                    ON DELETE CASCADE
            )
        """)

        conn.commit()

        print("Entertainment and Book Corner tables created successfully!")

    except Exception as error:
        conn.rollback()
        print("Database error:", error)
        raise

    finally:
        conn.close()


def get_entertainment_tables():

    conn = get_connection()

    try:
        tables = conn.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            AND name NOT LIKE 'sqlite_%'
            ORDER BY name
        """).fetchall()

        return [table[0] for table in tables]

    finally:
        conn.close()
