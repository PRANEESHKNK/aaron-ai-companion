import { useState, useEffect } from "react";
import {
  searchBooks,
  getReadingList,
  addBookToReadingList,
  updateReadingStatus,
  updateBookReview,
  removeBookFromReadingList,
} from "../services/api";

const STATUSES = [
  "Want to Read",
  "Currently Reading",
  "Completed",
];

function BookCorner() {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [readingList, setReadingList] = useState([]);

  const [activeTab, setActiveTab] = useState("Discover");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedBook, setSelectedBook] = useState(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");

  const [bookDetails, setBookDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // LOAD READING LIST
  async function loadReadingList() {
    try {
      const data = await getReadingList();
      setReadingList(data.reading_list || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadReadingList();
  }, []);

  // SEARCH BOOKS
  async function handleSearch(event) {
    event.preventDefault();

    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setMessage("");
    setActiveTab("Discover");

    try {
      const data = await searchBooks(query);
      setSearchResults(data.books || []);

      if (!data.books?.length) {
        setMessage("No books found. Try another search.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ADD BOOK
  async function handleAddBook(book) {
    setError("");
    setMessage("");

    try {
      await addBookToReadingList(book);

      setMessage(`"${book.title}" added to your library!`);

      await loadReadingList();
    } catch (err) {
      setError(err.message);
    }
  }

  // UPDATE READING STATUS
  async function handleStatusChange(bookId, status) {
    try {
      await updateReadingStatus(bookId, status);
      await loadReadingList();
      setMessage("Reading status updated!");
    } catch (err) {
      setError(err.message);
    }
  }

  // REMOVE BOOK
  async function handleRemove(bookId) {
    if (!window.confirm("Remove this book from your reading list?")) {
      return;
    }

    try {
      await removeBookFromReadingList(bookId);
      await loadReadingList();
      setMessage("Book removed from your library.");
    } catch (err) {
      setError(err.message);
    }
  }

  // OPEN REVIEW
  function openReview(book) {
    setSelectedBook(book);
    setRating(book.rating ?? 5);
    setReview(book.review || "");
  }

  // SAVE REVIEW
  async function handleSaveReview() {
    try {
      await updateBookReview(
        selectedBook.id,
        Number(rating),
        review
      );

      await loadReadingList();

      setSelectedBook(null);
      setMessage("Your review has been saved!");
    } catch (err) {
      setError(err.message);
    }
  }

  // OPEN BOOK DETAILS
  async function handleOpenDetails(book) {
    setBookDetails(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const details = await getBookDetails(
        book.open_library_key
      );

      setBookDetails({
        ...book,
        ...details,
      });
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  // CLOSE DETAILS
  function closeDetails() {
    setBookDetails(null);
    setDetailsError("");
    setDetailsLoading(false);
  }

  // BOOK COVER
  function getCover(coverId, size = "M") {
    if (!coverId) return null;

    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
  }

  // READING STATISTICS
  const counts = {
    "Want to Read": readingList.filter(
      (book) => book.status === "Want to Read"
    ).length,

    "Currently Reading": readingList.filter(
      (book) => book.status === "Currently Reading"
    ).length,

    Completed: readingList.filter(
      (book) => book.status === "Completed"
    ).length,
  };

  const visibleBooks =
    activeTab === "Discover"
      ? searchResults
      : readingList.filter(
          (book) => book.status === activeTab
        );

  // BOOK CARD
  function BookCard({ book, isSaved = false }) {
    return (
      <div className="bg-[#171423] border border-white/10 rounded-2xl p-4 hover:border-purple-500/50 transition">

        <div className="flex gap-4">

          <div className="w-24 h-36 shrink-0 bg-[#282238] rounded-lg overflow-hidden flex items-center justify-center">

            {getCover(book.cover_id) ? (
              <img
                src={getCover(book.cover_id)}
                alt={book.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <span className="text-3xl">📖</span>
            )}

          </div>

          <div className="flex-1 min-w-0">

            <h3 className="font-semibold text-white text-lg line-clamp-2">
              {book.title}
            </h3>

            <p className="text-purple-300 text-sm mt-2">
              {book.authors?.join(", ") || "Unknown author"}
            </p>

            <p className="text-gray-500 text-xs mt-2">
              {book.first_publish_year || "Publication year unavailable"}
            </p>

            {book.subjects?.length > 0 && (
              <p className="text-gray-400 text-xs mt-2 line-clamp-2">
                {book.subjects.slice(0, 3).join(" • ")}
              </p>
            )}

          </div>

        </div>

        <button
          onClick={() => handleOpenDetails(book)}
          className="mt-4 text-sm text-purple-300 hover:text-purple-200 underline"
        >
          View Book Details
        </button>

        {isSaved ? (
          <div className="mt-4 space-y-3">

            <select
              value={book.status}
              onChange={(e) =>
                handleStatusChange(book.id, e.target.value)
              }
              className="w-full bg-[#252035] text-white border border-purple-500/30 rounded-lg p-3 text-sm outline-none focus:border-purple-400"
            >
              {STATUSES.map((status) => (
                <option
                  key={status}
                  value={status}
                  className="bg-[#171423] text-white"
                >
                  {status}
                </option>
              ))}
            </select>

            <div className="flex gap-2">

              <button
                onClick={() => openReview(book)}
                className="flex-1 bg-purple-600/20 text-purple-300 border border-purple-500/30 rounded-lg py-2 text-sm hover:bg-purple-600/30"
              >
                ⭐ Review
              </button>

              <button
                onClick={() => handleRemove(book.id)}
                className="px-4 bg-red-500/10 text-red-300 rounded-lg text-sm hover:bg-red-500/20"
              >
                Remove
              </button>

            </div>

          </div>
        ) : (
          <button
            onClick={() => handleAddBook(book)}
            className="w-full mt-4 bg-purple-600 hover:bg-purple-500 rounded-xl py-2.5 text-sm font-medium transition"
          >
            + Add to My Library
          </button>
        )}

      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* WELCOME BANNER */}
      <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/30 border border-purple-500/20 rounded-3xl p-8">

        <p className="text-purple-300 text-sm mb-2">
          A little world of stories
        </p>

        <h1 className="text-3xl font-bold">
          Welcome to Book Corner 📚
        </h1>

        <p className="text-gray-300 mt-3">
          Discover new stories, track your reading journey
          and keep your favourite books close.
        </p>

      </div>

      {/* READING STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {[
          {
            label: "Want to Read",
            count: counts["Want to Read"],
            icon: "📚",
          },
          {
            label: "Currently Reading",
            count: counts["Currently Reading"],
            icon: "📖",
          },
          {
            label: "Completed",
            count: counts.Completed,
            icon: "✨",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-[#171423] border border-white/10 rounded-2xl p-5"
          >
            <span className="text-2xl">{item.icon}</span>

            <p className="text-3xl font-bold text-purple-300 mt-3">
              {item.count}
            </p>

            <p className="text-gray-400 text-sm mt-1">
              {item.label}
            </p>
          </div>
        ))}

      </div>

      {/* SEARCH */}
      <div>

        <h2 className="text-xl font-semibold mb-4">
          Discover Books
        </h2>

        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3"
        >

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books, authors or genres..."
            className="flex-1 bg-[#171423] border border-white/10 rounded-xl px-5 py-4 text-white outline-none focus:border-purple-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 px-8 py-4 rounded-xl font-medium"
          >
            {loading ? "Searching..." : "Search"}
          </button>

        </form>

      </div>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl p-4">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-300 rounded-xl p-4">
          {message}
        </div>
      )}

      {/* READING TABS */}
      <div className="flex gap-2 overflow-x-auto pb-2">

        {["Discover", ...STATUSES].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setMessage("");
              setError("");
            }}
            className={`whitespace-nowrap px-5 py-3 rounded-xl text-sm transition ${
              activeTab === tab
                ? "bg-purple-600 text-white"
                : "bg-[#171423] text-gray-400 border border-white/10 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}

      </div>

      {/* BOOK RESULTS */}
      <div>

        <h2 className="text-xl font-semibold mb-5">
          {activeTab === "Discover"
            ? "Search Results"
            : activeTab}
        </h2>

        {visibleBooks.length === 0 ? (
          <div className="bg-[#171423] border border-white/10 rounded-2xl p-10 text-center">

            <span className="text-5xl">📖</span>

            <h3 className="text-lg font-semibold mt-4">
              {activeTab === "Discover"
                ? "Your next favourite story awaits"
                : "No books on this shelf yet"}
            </h3>

            <p className="text-gray-400 text-sm mt-2">
              {activeTab === "Discover"
                ? "Search for a book to get started."
                : "Add books from Discover to build your collection."}
            </p>

          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {visibleBooks.map((book) => (
              <BookCard
                key={
                  activeTab === "Discover"
                    ? book.open_library_key
                    : book.id
                }
                book={book}
                isSaved={activeTab !== "Discover"}
              />
            ))}

          </div>
        )}

      </div>

      {/* BOOK DETAILS MODAL */}
      {(detailsLoading || bookDetails || detailsError) && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={closeDetails}
        >

          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#171423] border border-purple-500/30 rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >

            {detailsLoading ? (
              <p className="text-purple-300 text-center py-10">
                Loading book details...
              </p>
            ) : detailsError ? (
              <>
                <p className="text-red-300">{detailsError}</p>

                <button
                  onClick={closeDetails}
                  className="mt-4 bg-purple-600 px-5 py-2 rounded-lg"
                >
                  Close
                </button>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">

                  <h2 className="text-xl font-bold text-purple-300">
                    Book Details
                  </h2>

                  <button
                    onClick={closeDetails}
                    className="text-gray-400 hover:text-white text-xl"
                  >
                    ✕
                  </button>

                </div>

                <div className="flex flex-col sm:flex-row gap-6">

                  <div className="w-36 shrink-0">

                    {bookDetails.cover_id ? (
                      <img
                        src={getCover(bookDetails.cover_id, "L")}
                        alt={bookDetails.title}
                        className="w-full rounded-xl"
                      />
                    ) : (
                      <div className="h-48 bg-[#252035] rounded-xl flex items-center justify-center">
                        📖
                      </div>
                    )}

                  </div>

                  <div className="flex-1">

                    <h3 className="text-2xl font-bold">
                      {bookDetails.title}
                    </h3>

                    <p className="text-purple-300 mt-2">
                      {bookDetails.authors?.join(", ") || "Unknown author"}
                    </p>

                    <p className="text-gray-400 text-sm mt-2">
                      First published: {
                        bookDetails.first_publish_date ||
                        bookDetails.first_publish_year ||
                        "Unknown"
                      }
                    </p>

                    <p className="text-gray-300 mt-5 text-sm leading-7 whitespace-pre-line">
                      {bookDetails.description ||
                        "No description available for this book."}
                    </p>

                  </div>

                </div>

                <div className="mt-6">

                  <h4 className="font-semibold text-purple-300 mb-3">
                    Subjects & Genres
                  </h4>

                  <div className="flex flex-wrap gap-2">

                    {(bookDetails.subjects || []).slice(0, 10).map(
                      (subject, index) => (
                        <span
                          key={index}
                          className="bg-purple-600/20 text-purple-200 px-3 py-1 rounded-full text-xs"
                        >
                          {subject}
                        </span>
                      )
                    )}

                    {!bookDetails.subjects?.length && (
                      <p className="text-gray-500 text-sm">
                        No subjects available.
                      </p>
                    )}

                  </div>

                </div>

                <button
                  onClick={closeDetails}
                  className="w-full mt-7 bg-purple-600 hover:bg-purple-500 py-3 rounded-xl"
                >
                  Close Details
                </button>

              </>
            )}

          </div>

        </div>
      )}

      {/* REVIEW MODAL */}
      {selectedBook && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSelectedBook(null)}
        >

          <div
            className="w-full max-w-lg bg-[#171423] border border-purple-500/30 rounded-2xl p-7"
            onClick={(e) => e.stopPropagation()}
          >

            <h2 className="text-xl font-bold">
              Review: {selectedBook.title}
            </h2>

            <label className="block text-gray-300 text-sm mt-6 mb-2">
              Your rating (out of 5)
            </label>

            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full bg-[#252035] border border-purple-500/30 rounded-xl p-3 text-white"
            >
              {[5, 4, 3, 2, 1, 0].map((value) => (
                <option
                  key={value}
                  value={value}
                  className="bg-[#171423] text-white"
                >
                  {value} / 5
                </option>
              ))}
            </select>

            <label className="block text-gray-300 text-sm mt-5 mb-2">
              Your thoughts
            </label>

            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="What did you think about this book?"
              rows={4}
              className="w-full bg-[#252035] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-purple-500"
            />

            <div className="flex gap-3 mt-6">

              <button
                onClick={() => setSelectedBook(null)}
                className="flex-1 bg-white/5 rounded-xl py-3 text-gray-300"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveReview}
                className="flex-1 bg-purple-600 hover:bg-purple-500 rounded-xl py-3"
              >
                Save Review
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default BookCorner;
