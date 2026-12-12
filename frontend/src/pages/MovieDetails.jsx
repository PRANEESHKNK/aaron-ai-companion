
import { useEffect, useState } from "react";

import {
  getMovieDetails,
  getWatchProviders,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  markAsWatched,
} from "../services/api";

const IMAGE_BASE = "https://image.tmdb.org/t/p";

function MovieDetails({ movieId, onBack }) {
  const [movie, setMovie] = useState(null);
  const [providers, setProviders] = useState({});
  const [isInWatchlist, setIsInWatchlist] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rating, setRating] = useState("8");
  const [review, setReview] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadDetails() {
      try {
        setLoading(true);
        setError("");

        const [movieData, providerData, watchlistData] =
          await Promise.all([
            getMovieDetails(movieId),
            getWatchProviders(movieId),
            getWatchlist(),
          ]);

        setMovie(movieData);

        setProviders(
          providerData.availability || {}
        );

        const watchlist = watchlistData.watchlist || [];

        setIsInWatchlist(
          watchlist.some(
            (item) => Number(item.tmdb_id ?? item[0]) === movieId
          )
        );

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDetails();
  }, [movieId]);

  async function toggleWatchlist() {
    try {
      if (isInWatchlist) {
        await removeFromWatchlist(movieId);
        setIsInWatchlist(false);
        setMessage("Removed from your watchlist.");
      } else {
        await addToWatchlist(movieId);
        setIsInWatchlist(true);
        setMessage("Added to your watchlist!");
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleWatched(event) {
    event.preventDefault();

    try {
      await markAsWatched(
        movieId,
        rating,
        review
      );

      setMessage("Movie and review saved successfully!");
      setReview("");

    } catch (err) {
      setMessage(err.message);
    }
  }

  if (loading) {
    return (
      <p className="text-purple-300">
        Loading movie details...
      </p>
    );
  }

  if (error || !movie) {
    return (
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="text-purple-400"
        >
          ← Back to movies
        </button>

        <p className="text-red-400">
          {error || "Movie not found."}
        </p>
      </div>
    );
  }

  const cast = movie.credits?.cast?.slice(0, 8) || [];

  const trailer = movie.videos?.results?.find(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer" &&
      video.official
  ) || movie.videos?.results?.find(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer"
  );

  const streamingTypes = [
    { key: "flatrate", label: "Stream" },
    { key: "rent", label: "Rent" },
    { key: "buy", label: "Buy" },
  ];

  return (
    <div className="space-y-8">

      {/* Back Button */}
      <button
        onClick={onBack}
        className="text-purple-400 hover:text-purple-300"
      >
        ← Back to movies
      </button>

      {/* Movie Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10">

        {movie.backdrop_path && (
          <img
            src={`${IMAGE_BASE}/w1280${movie.backdrop_path}`}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}

        <div className="relative bg-gradient-to-r from-[#0B0914]/95 to-[#171423]/80 p-6 md:p-10 flex flex-col md:flex-row gap-8">

          {movie.poster_path && (
            <img
              src={`${IMAGE_BASE}/w500${movie.poster_path}`}
              alt={movie.title}
              className="w-48 rounded-2xl shadow-xl"
            />
          )}

          <div className="flex-1">

            <h1 className="text-3xl md:text-4xl font-bold">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-purple-300 italic mt-3">
                {movie.tagline}
              </p>
            )}

            <div className="flex flex-wrap gap-3 mt-5 text-sm text-gray-300">

              <span>
                📅 {movie.release_date || "Unknown"}
              </span>

              <span>
                ⭐ {movie.vote_average?.toFixed(1) || "N/A"}/10
              </span>

              <span>
                ⏱ {movie.runtime ? `${movie.runtime} min` : "Runtime unavailable"}
              </span>

            </div>

            <div className="flex flex-wrap gap-2 mt-5">

              {movie.genres?.map((genre) => (
                <span
                  key={genre.id}
                  className="bg-purple-600/20 border border-purple-500/30 text-purple-300 px-3 py-1 rounded-full text-sm"
                >
                  {genre.name}
                </span>
              ))}

            </div>

            <p className="text-gray-300 leading-relaxed mt-6">
              {movie.overview || "No overview available."}
            </p>

            <div className="flex flex-wrap gap-3 mt-7">

              <button
                onClick={toggleWatchlist}
                className="bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-xl transition"
              >
                {isInWatchlist
                  ? "✓ In Watchlist"
                  : "+ Add to Watchlist"}
              </button>

              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white/10 hover:bg-white/20 px-5 py-3 rounded-xl transition"
                >
                  ▶ Watch Trailer
                </a>
              )}

            </div>

          </div>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <p className="text-purple-300">
          {message}
        </p>
      )}

      {/* Cast */}
      <section>

        <h2 className="text-2xl font-bold mb-5">
          Top Cast 🎭
        </h2>

        {cast.length === 0 ? (
          <p className="text-gray-400">Cast information unavailable.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-4 gap-4">

            {cast.map((person) => (
              <div
                key={person.cast_id ?? person.credit_id}
                className="bg-[#171423] border border-white/10 rounded-xl overflow-hidden"
              >

                {person.profile_path ? (
                  <img
                    src={`${IMAGE_BASE}/w185${person.profile_path}`}
                    alt={person.name}
                    className="w-full aspect-[3/4] object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full aspect-[3/4] bg-gray-800 flex items-center justify-center text-gray-400">
                    No photo
                  </div>
                )}

                <div className="p-3">
                  <p className="font-semibold text-sm">
                    {person.name}
                  </p>

                  <p className="text-gray-400 text-xs mt-1">
                    {person.character}
                  </p>
                </div>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* India Streaming Providers */}
      <section>

        <h2 className="text-2xl font-bold mb-5">
          Where to Watch in India 🇮🇳
        </h2>

        {streamingTypes.map((type) => {
          const services = providers[type.key] || [];

          if (services.length === 0) return null;

          return (
            <div key={type.key} className="mb-6">

              <h3 className="text-lg font-semibold mb-3">
                {type.label}
              </h3>

              <div className="flex flex-wrap gap-4">

                {services.map((service) => (
                  <div
                    key={service.provider_id}
                    className="flex items-center gap-3 bg-[#171423] border border-white/10 rounded-xl p-3"
                  >

                    {service.logo_path && (
                      <img
                        src={`${IMAGE_BASE}/w92${service.logo_path}`}
                        alt=""
                        className="w-10 h-10 rounded-lg"
                      />
                    )}

                    <span className="text-sm">
                      {service.provider_name}
                    </span>

                  </div>
                ))}

              </div>
            </div>
          );
        })}

        {providers.link && (
          <a
            href={providers.link}
            target="_blank"
            rel="noreferrer"
            className="text-purple-400 hover:underline"
          >
            View all availability on TMDB →
          </a>
        )}

        {!providers.link && (
          <p className="text-gray-400">
            Streaming availability is currently unavailable.
          </p>
        )}

      </section>

      {/* Watched Review */}
      <section className="bg-[#171423] border border-white/10 rounded-2xl p-6">

        <h2 className="text-2xl font-bold mb-2">
          Watched this movie? ⭐
        </h2>

        <p className="text-gray-400 mb-6">
          Save your rating and personal review.
        </p>

        <form
          onSubmit={handleWatched}
          className="space-y-4"
        >

          <div>
            <label className="block text-sm mb-2">
              Your rating (0–10)
            </label>

            <input
              type="number"
              min="0"
              max="10"
              step="0.5"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
              className="w-full md:w-40 bg-[#0B0914] border border-white/10 rounded-xl p-3 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Your review
            </label>

            <textarea
              value={review}
              onChange={(event) => setReview(event.target.value)}
              placeholder="What did you think about this movie?"
              rows="4"
              className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-4 outline-none focus:border-purple-500 resize-y"
            />
          </div>

          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-xl transition"
          >
            Save Watched Movie
          </button>

        </form>

      </section>

    </div>
  );
}

export default MovieDetails;
