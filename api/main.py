from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from requests.exceptions import RequestException
from services.birthday_service import get_birthday_status
from api.books import router as books_router
from api.academics import router as academics_router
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

from api.auth import router as auth_router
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