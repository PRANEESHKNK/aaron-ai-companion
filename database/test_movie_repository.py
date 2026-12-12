
from database.entertainment_db import create_entertainment_tables
from database.movie_repository import save_movie, get_saved_movies
from services.movie_service import search_movies

create_entertainment_tables()

movies = search_movies("Inception")

if movies:
    save_movie(movies[0])

    saved = get_saved_movies()

    print("Saved movies:", len(saved))

    for movie in saved:
        print(movie["title"] if isinstance(movie, dict) else movie[1])
