
from database.movie_repository import (
    mark_as_watched,
    get_watched_movies
)

movie_id = 27205

mark_as_watched(
    movie_id,
    rating=9.5,
    review="Brilliant story, mind-bending concept and amazing cinematography!"
)

watched = get_watched_movies()

print("\nWatched Movies:")

for movie in watched:
    print("Title:", movie[1])
    print("Rating:", movie[7])
    print("Review:", movie[8])
