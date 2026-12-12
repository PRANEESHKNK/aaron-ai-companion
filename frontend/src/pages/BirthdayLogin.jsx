
import { useState } from "react";
import { login } from "../services/api";

function BirthdayLogin({ onLoginSuccess }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  async function handleLogin(e) {
    e.preventDefault();

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await login(password);
      setPassword("");
      onLoginSuccess();
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0914] flex items-center justify-center px-5">

      <div className="w-full max-w-md">

        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-purple-400">
            ✦ Aaron
          </h1>

          <p className="text-gray-500 text-sm mt-3">
            A little space made just for you
          </p>
        </div>

        <div className="bg-[#171423] border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-950/30">

          <div className="text-center mb-8">
            <div className="text-5xl mb-5">💜</div>

            <h2 className="text-2xl font-semibold text-white">
              Welcome, Akshaya
            </h2>

            <p className="text-gray-400 text-sm mt-3">
              Your personal space is waiting for you.
            </p>
          </div>

          <form onSubmit={handleLogin}>

            <label className="block text-sm text-gray-300 mb-2">
              Your password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full bg-[#0B0914] border border-white/10 rounded-xl px-4 py-3 pr-16 text-white outline-none focus:border-purple-500 transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-300 text-sm"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <p className="text-red-400 text-sm mt-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition"
            >
              {loading ? "Signing in..." : "Enter Aaron →"}
            </button>

          </form>

          <p className="text-center text-gray-500 text-xs mt-7">
            A private space, created with love.
          </p>

        </div>

      </div>
    </div>
  );
}

export default BirthdayLogin;
