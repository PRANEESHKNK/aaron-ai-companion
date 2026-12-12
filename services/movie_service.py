
import os
import requests

from dotenv import load_dotenv

load_dotenv()

TMDB_BASE_URL = "https://api.themoviedb.org/3"
IMAGE_BASE_URL = "https://image.tmdb.org/t/p"

TMDB_TOKEN = os.getenv("TMDB_API_READ_ACCESS_TOKEN")


def get_headers():

    if not TMDB_TOKEN:
        raise ValueError(
            "TMDB API token missing. Check your .env file."
        )

    return {
        "Authorization": f"Bearer {TMDB_TOKEN}",
        "accept": "application/json"
    }


def search_movies(query, page=1):

    query = query.strip()

    if not query:
        return []

    if page < 1:
        raise ValueError("Page must be 1 or greater.")

    url = f"{TMDB_BASE_URL}/search/movie"

    params = {
        "query": query,
        "page": page,
        "include_adult": False,
        "language": "en-US",
        "region": "US"
    }

    response = requests.get(
        url,
        headers=get_headers(),
        params=params,
        timeout=15
    )

    response.raise_for_status()

    data = response.json()

    return data.get("results", [])


def discover_hollywood_movies(page=1):

    url = f"{TMDB_BASE_URL}/discover/movie"

    params = {
        "with_origin_country": "US",
        "sort_by": "popularity.desc",
        "include_adult": False,
        "language": "en-US",
        "page": page
    }

    response = requests.get(
        url,
        headers=get_headers(),
        params=params,
        timeout=15
    )
    if page < 1:
        raise ValueError("Page must be 1 or greater.")

    response.raise_for_status()

    return response.json().get("results", [])


def get_movie_details(movie_id):

    url = f"{TMDB_BASE_URL}/movie/{movie_id}"

    params = {
        "language": "en-US",
        "append_to_response": "credits,videos"
    }

    response = requests.get(
        url,
        headers=get_headers(),
        params=params,
        timeout=15
    )

    response.raise_for_status()

    return response.json()


def get_movie_watch_providers(movie_id):

    url = (
        f"{TMDB_BASE_URL}/movie/"
        f"{movie_id}/watch/providers"
    )

    response = requests.get(
        url,
        headers=get_headers(),
        timeout=15
    )

    response.raise_for_status()

    data = response.json()

    # India availability
    return data.get("results", {}).get("IN", {})


def get_poster_url(poster_path):

    if not poster_path:
        return None

    return f"{IMAGE_BASE_URL}/w500{poster_path}"


def get_backdrop_url(backdrop_path):

    if not backdrop_path:
        return None

    return f"{IMAGE_BASE_URL}/w1280{backdrop_path}"
