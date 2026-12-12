
from services.movie_service import (
    search_movies,
    get_poster_url,
    get_movie_details,
    get_movie_watch_providers
)

try:

    print("\nSearching for Inception...\n")

    movies = search_movies("Inception")

    if not movies:
        print("No movies found.")

    else:

        movie = movies[0]

        print("Title:", movie["title"])
        print("Release date:", movie.get("release_date"))
        print("Rating:", movie.get("vote_average"))
        print("Overview:", movie.get("overview"))

        poster = get_poster_url(
            movie.get("poster_path")
        )

        print("\nPoster URL:", poster)

        # Retrieve complete movie details
        details = get_movie_details(movie["id"])

        print("\nCast:")

        for actor in details.get("credits", {}).get("cast", [])[:5]:
            print("-", actor["name"])

        # Check Indian streaming providers
        providers = get_movie_watch_providers(movie["id"])

        print("\nIndia streaming availability:")
        print(providers)

except Exception as error:

    print("Movie service error:", error)
