
import { useState, useEffect } from "react";
import AIChat from "./pages/AIChat";
import BirthdayExperience from "./pages/BirthdayExperience";
import MovieLounge from "./pages/MovieLounge";
import Watchlist from "./pages/Watchlist";
import MovieDetails from "./pages/MovieDetails";
import BirthdayLogin from "./pages/BirthdayLogin";
import BookCorner from "./pages/BookCorner";
import DailyPlanner from "./pages/DailyPlanner";
import { apiRequest, getCurrentUser } from "./services/api";
import Academics from "./pages/Academics";
import Games from "./pages/Games";
function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");

  const menuItems = [
    { name: "Dashboard", icon: "🏠" },
    { name: "AI Chat", icon: "💬" },
    { name: "Music Studio", icon: "🎵" },
    { name: "Movie Lounge", icon: "🎬" },
    { name: "Watchlist", icon: "❤️" },
    { name: "Birthday Surprise", icon: "🎂" },
    { name: "Book Corner", icon: "📚" },
    { name: "Academics", icon: "🎓" },
    { name: "Daily Planner", icon: "📅" },
    { name: "Games", icon: "🎮" },
  ];

  // Check login session
  useEffect(() => {
    async function checkSession() {
      try {
        await getCurrentUser();
        setAuthenticated(true);
      } catch {
        setAuthenticated(false);
      } finally {
        setCheckingSession(false);
      }
    }

    checkSession();
  }, []);

  // Check backend connection
  useEffect(() => {
    apiRequest("/")
      .then(data =>
        console.log("Aaron Backend:", data.message, data.status)
      )
      .catch(error =>
        console.error("Connection failed:", error)
      );
  }, []);

  // Loading screen
  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#0B0914] flex items-center justify-center">
        <p className="text-purple-300 text-lg">
          ✨ Preparing your Aaron experience...
        </p>
      </div>
    );
  }

  // Login screen
  if (!authenticated) {
    return (
      <BirthdayLogin
        onLoginSuccess={() => setAuthenticated(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-white flex">

      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-[#12101E] border-r border-white/10 p-6">

        <h1 className="text-3xl font-bold text-purple-400 mb-10">
          ✨ Aaron
        </h1>

        <p className="text-xs text-gray-500 uppercase mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                setActivePage(item.name);
                setSelectedMovieId(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition ${
                activePage === item.name
                  ? "bg-purple-600/20 text-purple-300 border border-purple-500/30"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-12 text-gray-500 text-sm">
          Your personal companion 💜
        </div>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-8">

        <header className="flex justify-between items-center mb-12">
          <div>
            <p className="text-gray-400 text-sm">
              Your personal AI companion
            </p>

            <h2 className="text-3xl font-bold mt-1">
              {selectedMovieId !== null
                ? "Movie Details"
                : activePage}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            <span className="text-gray-400 text-sm">
              Online
            </span>
          </div>
        </header>

        {/* Movie Details */}
        {selectedMovieId !== null ? (

          <MovieDetails
            movieId={selectedMovieId}
            onBack={() => setSelectedMovieId(null)}
          />

        ) : activePage === "Dashboard" ? (

          /* Dashboard */
          <>
            <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/30 border border-purple-500/20 rounded-3xl p-10 mb-8">

              <p className="text-purple-300 mb-3">
                Welcome to your space
              </p>

              <h1 className="text-4xl font-bold mb-4">
                Hello, Akshaya! 💜
              </h1>

              <p className="text-gray-300">
                Your personal companion is here to help you
                learn, discover, create and grow.
              </p>

            </div>

            <h3 className="text-xl font-semibold mb-5">
              Explore Aaron
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

              {menuItems.slice(1).map((item) => (
                <button
                  key={item.name}
                  onClick={() => setActivePage(item.name)}
                  className="text-left bg-[#171423] border border-white/10 rounded-2xl p-6 hover:border-purple-500/50 hover:bg-[#201A31] transition"
                >
                  <span className="text-3xl">
                    {item.icon}
                  </span>

                  <h4 className="text-lg font-semibold mt-4">
                    {item.name}
                  </h4>

                  <p className="text-gray-400 text-sm mt-2">
                    Explore your {item.name.toLowerCase()} space.
                  </p>

                </button>
              ))}

            </div>
          </>
	) : activePage === "AI Chat" ? (

  <AIChat />
        ) : activePage === "Movie Lounge" ? (

          <MovieLounge />

        ) : activePage === "Watchlist" ? (

          <Watchlist
            onSelectMovie={(movieId) =>
              setSelectedMovieId(movieId)
            }
          />

        ) : activePage === "Birthday Surprise" ? (

          <BirthdayExperience />

        ) : activePage === "Book Corner" ? (

          <BookCorner />

        ) : activePage === "Academics" ? (

          <Academics />

        ) : activePage === "Games" ? (

          <Games />

        ) : activePage === "Daily Planner" ? (

          <DailyPlanner />

        ) : (

          <div className="bg-[#171423] border border-white/10 rounded-2xl p-10">

            <h3 className="text-2xl font-semibold mb-3">
              {activePage}
            </h3>

            <p className="text-gray-400">
              This section is coming soon.
              We're building it step by step!
            </p>


          </div>

        )}

      </main>
    </div>
  );
}

export default App;
