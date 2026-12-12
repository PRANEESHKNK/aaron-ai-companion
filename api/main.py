from api.chat import router as chat_router
from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from requests.exceptions import RequestException
from services.birthday_service import get_birthday_status
from api.books import router as books_router
from api.academics import router as academics_router
from api.planner import router as planner_router

from database.movie_repository import (
    save_movie,
    add_to_watchlist,
    remove_from_watchlist,
    get_watchlist,
    mark_as_watched,
    get_watched_movies
)

from services.movie_service import (
    search_movies,
    discover_hollywood_movies,
    get_movie_details,
    get_movie_watch_providers
)
import os

from dotenv import load_dotenv
from starlette.middleware.sessions import SessionMiddleware

from api.auth import router as auth_router, require_authentication
from api.birthday import router as birthday_router
app = FastAPI(
    title="Aaron API",
    description="Personal AI Companion Backend",
    version="1.0.0"
)
load_dotenv()

ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
IS_PRODUCTION = ENVIRONMENT == "production"

# Frontend origins
if IS_PRODUCTION:
    frontend_origins = [
        origin.strip()
        for origin in os.getenv("FRONTEND_ORIGINS", "").split(",")
        if origin.strip()
    ]

    if not frontend_origins:
        raise RuntimeError(
            "FRONTEND_ORIGINS must be configured in production."
        )
else:
    frontend_origins = [
        "http://localhost:5173"
    ]
print("ENVIRONMENT:", ENVIRONMENT)
print("IS_PRODUCTION:", IS_PRODUCTION)
print("CORS ALLOWED ORIGINS:", repr(frontend_origins))
# Session configuration
session_secret = os.getenv("SESSION_SECRET")

if not session_secret:
    raise RuntimeError("SESSION_SECRET is not configured.")

app.add_middleware(
    SessionMiddleware,
    secret_key=session_secret,
    session_cookie="aaron_session",
    max_age=3600,
    same_site="none" if IS_PRODUCTION else "lax",
    https_only=IS_PRODUCTION,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)
# REGISTER ROUTERS

app.include_router(auth_router)
app.include_router(birthday_router)
app.include_router(books_router)
app.include_router(academics_router)
app.include_router(planner_router)
app.include_router(chat_router)
print("DEBUG ENVIRONMENT:", repr(ENVIRONMENT))
print("DEBUG IS_PRODUCTION:", repr(IS_PRODUCTION))
print("DEBUG FRONTEND_ORIGINS:", repr(frontend_origins))

# HOME

@app.get("/")
def home():
    return {
        "message": "Welcome to Aaron API!",
        "status": "running"
    }


# HEALTH CHECK

@app.get("/health")
def health_check():
    return {"status": "healthy"}


# BIRTHDAY STATUS

@app.get("/birthday/status")
def birthday_status():
    return get_birthday_status()


# MOVIE SEARCH

@app.get(
    "/movies/search",
    dependencies=[Depends(require_authentication)]
)
def movie_search(
    query: str,
    page: int = Query(default=1, ge=1)
):
    try:
        movies = search_movies(query, page)

        return {
            "total_results": len(movies),
            "movies": movies
        }

    except RequestException:
        raise HTTPException(503, "TMDB service unavailable")


# MOVIE DISCOVERY

@app.get(
    "/movies/discover",
    dependencies=[Depends(require_authentication)]
)
def discover_movies(page: int = Query(default=1, ge=1)):
    try:
        movies = discover_hollywood_movies(page)

        return {
            "total_results": len(movies),
            "movies": movies
        }

    except RequestException:
        raise HTTPException(503, "TMDB service unavailable")


# MOVIE DETAILS

@app.get(
    "/movies/{movie_id}",
    dependencies=[Depends(require_authentication)]
)
def movie_details(movie_id: int):

    if movie_id <= 0:
        raise HTTPException(400, "Invalid movie ID")

    try:
        movie = get_movie_details(movie_id)

        if not movie or not movie.get("id"):
            raise HTTPException(404, "Movie not found")

        return movie

    except RequestException:
        raise HTTPException(503, "TMDB service unavailable")


# WATCH PROVIDERS

@app.get(
    "/movies/{movie_id}/watch-providers",
    dependencies=[Depends(require_authentication)]
)
def movie_watch_providers(movie_id: int):

    if movie_id <= 0:
        raise HTTPException(400, "Invalid movie ID")

    try:
        providers = get_movie_watch_providers(movie_id)

        return {
            "movie_id": movie_id,
            "region": "IN",
            "availability": providers
        }

    except RequestException:
        raise HTTPException(503, "TMDB service unavailable")


# ADD TO WATCHLIST

@app.post(
    "/watchlist/{movie_id}",
    dependencies=[Depends(require_authentication)]
)
def add_movie_to_watchlist(movie_id: int):

    try:
        movie = get_movie_details(movie_id)

        if not movie:
            raise HTTPException(404, "Movie not found")

        save_movie(movie)
        add_to_watchlist(movie_id)

        return {"message": "Movie added to watchlist"}

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(400, "Unable to add movie to watchlist")


# VIEW WATCHLIST

@app.get(
    "/watchlist",
    dependencies=[Depends(require_authentication)]
)
def view_watchlist():
    return {"watchlist": get_watchlist()}


# REMOVE FROM WATCHLIST

@app.delete(
    "/watchlist/{movie_id}",
    dependencies=[Depends(require_authentication)]
)
def delete_movie_from_watchlist(movie_id: int):

    if movie_id <= 0:
        raise HTTPException(400, "Invalid movie ID")

    remove_from_watchlist(movie_id)

    return {"message": "Movie removed from watchlist"}


# MARK AS WATCHED

@app.post(
    "/watched/{movie_id}",
    dependencies=[Depends(require_authentication)]
)
def mark_movie_watched(
    movie_id: int,
    rating: float | None = Query(default=None, ge=0, le=10),
    review: str | None = None
):
    if movie_id <= 0:
        raise HTTPException(400, "Invalid movie ID")

    try:
        mark_as_watched(movie_id, rating, review)

        return {"message": "Movie marked as watched"}

    except Exception:
        raise HTTPException(
            400,
            "Unable to mark movie as watched."
        )


# VIEW WATCHED MOVIES

@app.get(
    "/watched",
    dependencies=[Depends(require_authentication)]
)
def view_watched_movies():
    return {"watched_movies": get_watched_movies()}