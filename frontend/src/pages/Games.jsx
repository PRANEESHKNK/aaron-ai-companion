
import { useState } from "react";

import TriviaQuiz from "./TriviaQuiz";
import Riddles from "./Riddles";
import WordGames from "./WordGames";
import EntertainmentQuiz from "./EntertainmentQuiz";

const games = [
  {
    title: "Trivia Quiz",
    description: "Test your knowledge across science, technology and general knowledge.",
    icon: "🧠",
    tag: "Knowledge",
    color: "from-violet-500/20 to-purple-500/5",
    difficulty: "Easy to Hard",
  },
  {
    title: "Riddles",
    description: "Solve clever puzzles, brain teasers and mysterious questions.",
    icon: "🔍",
    tag: "Brain Training",
    color: "from-blue-500/20 to-cyan-500/5",
    difficulty: "Think carefully",
  },
  {
    title: "Word Games",
    description: "Challenge your vocabulary with word puzzles and scrambled words.",
    icon: "🔤",
    tag: "Vocabulary",
    color: "from-pink-500/20 to-rose-500/5",
    difficulty: "All levels",
  },
  {
    title: "Entertainment Quiz",
    description: "Explore Hollywood movies, music, actors and pop culture.",
    icon: "🎬",
    tag: "Entertainment",
    color: "from-amber-500/20 to-orange-500/5",
    difficulty: "Fun mode",
  },
];

export default function Games() {
  const [activeGame, setActiveGame] = useState(null);

  if (activeGame === "Trivia Quiz") {
    return <TriviaQuiz onBack={() => setActiveGame(null)} />;
  }

  if (activeGame === "Riddles") {
    return <Riddles onBack={() => setActiveGame(null)} />;
  }

  if (activeGame === "Word Games") {
    return <WordGames onBack={() => setActiveGame(null)} />;
  }

  if (activeGame === "Entertainment Quiz") {
    return <EntertainmentQuiz onBack={() => setActiveGame(null)} />;
  }

  return (
    <div className="min-h-screen bg-[#0b0914] p-6 md:p-10 text-white">
      <div className="max-w-6xl mx-auto">

        <div className="mb-10">
          <p className="text-purple-400 text-sm font-semibold tracking-widest uppercase mb-3">
            Aaron's Playground
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Games & <span className="text-purple-400">Quizzes</span>
          </h1>

          <p className="text-gray-400 max-w-xl">
            Take a break, challenge your mind, and have some fun.
            Choose your next challenge!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {games.map((game) => (
            <div
              key={game.title}
              className={`group relative overflow-hidden rounded-3xl border border-white/10
              bg-gradient-to-br ${game.color} bg-[#151221] p-7
              transition-all duration-300 hover:-translate-y-1
              hover:border-purple-400/50 hover:shadow-xl hover:shadow-purple-950/30`}
            >
              <div className="flex items-start justify-between mb-7">
                <div className="text-5xl">{game.icon}</div>

                <span className="rounded-full border border-purple-400/20
                  bg-purple-400/10 px-3 py-1 text-xs text-purple-300">
                  {game.tag}
                </span>
              </div>

              <h2 className="text-2xl font-bold mb-2">
                {game.title}
              </h2>

              <p className="text-sm leading-6 text-gray-400 mb-6">
                {game.description}
              </p>

              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {game.difficulty}
                </span>

                <button
                  onClick={() => setActiveGame(game.title)}
                  className="rounded-xl bg-purple-600 hover:bg-purple-500
                  px-5 py-2.5 text-sm font-semibold text-white transition"
                >
                  Play Now →
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-purple-400/20
          bg-purple-500/5 p-6 md:p-8">
          <p className="text-purple-300 text-sm font-semibold mb-2">
            ✨ A little challenge every day
          </p>

          <h3 className="text-xl font-bold mb-2">
            Keep your mind active!
          </h3>

          <p className="text-gray-400 text-sm">
            New challenges and quizzes will be waiting here.
          </p>
        </div>

      </div>
    </div>
  );
}
