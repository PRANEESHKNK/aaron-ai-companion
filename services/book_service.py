
import requests

OPEN_LIBRARY_URL = "https://openlibrary.org/search.json"
OPEN_LIBRARY_BASE = "https://openlibrary.org"


def search_books(query, page=1, limit=20):

    if not query or not query.strip():
        return []

    params = {
        "q": query.strip(),
        "page": page,
        "limit": limit,
        "fields": (
            "key,title,author_name,cover_i,"
            "first_publish_year,subject"
        )
    }

    response = requests.get(
        OPEN_LIBRARY_URL,
        params=params,
        timeout=10
    )

    response.raise_for_status()

    data = response.json()

    books = []

    for item in data.get("docs", []):

        if not item.get("key") or not item.get("title"):
            continue

        books.append({
            "open_library_key": item["key"],
            "title": item["title"],
            "authors": item.get("author_name", []),
            "cover_id": item.get("cover_i"),
            "first_publish_year": item.get("first_publish_year"),
            "subjects": item.get("subject", [])[:5]
        })

    return books


def get_book_details(open_library_key):

    if (
        not isinstance(open_library_key, str)
        or not open_library_key.startswith("/works/")
        or len(open_library_key) > 200
        or "?" in open_library_key
        or "#" in open_library_key
    ):
        raise ValueError("Invalid Open Library book key")

    url = f"{OPEN_LIBRARY_BASE}{open_library_key}.json"

    response = requests.get(url, timeout=10)

    response.raise_for_status()

    data = response.json()

    description = data.get("description", "")

    if isinstance(description, dict):
        description = description.get("value", "")

    covers = data.get("covers") or []

    return {
        "title": data.get("title"),
        "description": description,
        "subjects": data.get("subjects", [])[:15],
        "first_publish_date": data.get("first_publish_date"),
        "cover_id": covers[0] if covers else None
    }
