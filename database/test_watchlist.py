
from database.movie_repository import (
    add_to_watchlist,
    get_watchlist,
    remove_from_watchlist
)

movie_id = 27205

add_to_watchlist(movie_id)

print("Watchlist:", get_watchlist())

remove_from_watchlist(movie_id)

print("After removal:", get_watchlist())
