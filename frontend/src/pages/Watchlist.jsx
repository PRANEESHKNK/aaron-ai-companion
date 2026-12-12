
import { useEffect, useState } from "react";
import {
  getWatchlist,
  removeFromWatchlist,
} from "../services/api";

const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

function Watchlist({ onSelectMovie }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadWatchlist() {
    try {
      setLoading(true);
      setError("");

      const data = await getWatchlist();
      setMovies(data.watchlist || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(movieId) {
    try {
      await removeFromWatchlist(movieId);

      setMovies((previous) =>
        previous.filter(
          (movie) => Number(movie.tmdb_id ?? movie[0]) !== movieId
        )
      );

      setMessage("Movie removed from your watchlist.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    loadWatchlist();
  }, []);

  if (loading) {
    return (
      <p className="text-purple-300">
        Loading your watchlist...
      </p>
    );
  }

  if (error) {
    return (
      <div className="space-y-3">
        <p className="text-red-400">{error}</p>
        <button
          onClick={loadWatchlist}
          className="text-purple-400"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      <div>
        <p className="text-purple-300 text-sm">
          Your personal collection
        </p>

        <h1 className="text-3xl font-bold mt-2">
          My Watchlist 🎬
        </h1>

        <p className="text-gray-400 mt-2">
          Movies you want to watch.
        </p>
      </div>

      {message && (
        <p className="text-purple-300">{message}</p>
      )}

      <p className="text-gray-400">
        {movies.length} saved movies
      </p>

      {movies.length === 0 ? (
        <div className="bg-[#171423] border border-white/10 rounded-2xl p-10 text-center">
          <p className="text-4xl mb-4">🍿</p>
          <h2 className="text-xl font-semibold">
            Your watchlist is empty
          </h2>
          <p className="text-gray-400 mt-2">
            Explore Movie Lounge and save movies you want to watch.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">

          {movies.map((movie) => {
            const movieId = Number(movie.tmdb_id ?? movie[0]);
            const title = movie.title ?? movie[1];
            const poster = movie.poster_path ?? movie[4];

            return (
              <div
                key={movieId}
                className="bg-[#171423] border border-white/10 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onSelectMovie(movieId)}
                  className="w-full text-left"
                >
                  {poster ? (
                    <img
                      src={`${IMAGE_BASE}${poster}`}
                      alt={title}
                      loading="lazy"
                      className="w-full aspect-[2/3] object-cover"
                    />
                  ) : (
                    <div className="w-full aspect-[2/3] bg-gray-800 flex items-center justify-center">
                      No poster
                    </div>
                  )}

                  <div className="p-4">
                    <h3 className="font-semibold truncate">
                      {title}
                    </h3>

                    <p className="text-purple-400 text-sm mt-2">
                      View details →
                    </p>
                  </div>
                </button>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => handleRemove(movieId)}
                    className="w-full bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg py-2 text-sm transition"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default Watchlist;
