
import { useEffect, useState } from "react";

import {
  discoverMovies,
  searchMovies,
} from "../services/api";

import MovieDetails from "./MovieDetails";

function MovieLounge() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMovieId, setSelectedMovieId] = useState(null);

  // Load popular Hollywood movies
  async function loadMovies() {
    try {
      setLoading(true);
      setError("");

      const data = await discoverMovies();

      setMovies(data.movies || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Search movies
  async function handleSearch(event) {
    event.preventDefault();

    if (!query.trim()) {
      loadMovies();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await searchMovies(query);

      setMovies(data.movies || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Load movies when page opens
  useEffect(() => {
    loadMovies();
  }, []);

  // Show selected movie details
  if (selectedMovieId !== null) {
    return (
      <MovieDetails
        movieId={selectedMovieId}
        onBack={() => setSelectedMovieId(null)}
      />
    );
  }

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <div>
        <p className="text-purple-300 text-sm">
          Your entertainment space
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Movie Lounge 🎬
        </h1>

        <p className="text-gray-400 mt-2">
          Discover movies, explore stories and find where to watch.
        </p>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        className="flex gap-3"
      >
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search movies..."
          className="flex-1 min-w-0 bg-[#171423] border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-purple-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 px-6 rounded-xl transition"
        >
          Search
        </button>
      </form>

      {/* Loading */}
      {loading && (
        <p className="text-purple-300">
          Loading movies...
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <p className="text-red-400">
            {error}
          </p>

          <button
            onClick={loadMovies}
            className="text-purple-300 mt-3 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty Results */}
      {!loading && !error && movies.length === 0 && (
        <p className="text-gray-400">
          No movies found.
        </p>
      )}

      {/* Movie Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">

        {movies.map((movie) => (

          <button
            key={movie.id}
            type="button"
            onClick={() => setSelectedMovieId(movie.id)}
            className="text-left w-full cursor-pointer bg-[#171423] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/50 hover:-translate-y-1 transition duration-200"
          >

            {/* Poster */}
            {movie.poster_path ? (
              <img
                src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                alt={movie.title}
                loading="lazy"
                className="w-full aspect-[2/3] object-cover"
              />
            ) : (
              <div className="w-full aspect-[2/3] bg-gray-800 flex items-center justify-center text-gray-400">
                No poster available
              </div>
            )}

            {/* Movie Information */}
            <div className="p-4">

              <h3 className="font-semibold truncate">
                {movie.title}
              </h3>

              <p className="text-gray-400 text-sm mt-2">
                {movie.release_date || "Release date unavailable"}
              </p>

              <p className="text-purple-300 text-sm mt-2">
                ⭐ {movie.vote_average?.toFixed(1) ?? "N/A"}
              </p>

              <p className="text-purple-400 text-xs mt-3">
                View details →
              </p>

            </div>

          </button>

        ))}

      </div>

    </div>
  );
}

export default MovieLounge;
