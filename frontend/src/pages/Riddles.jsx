
import { useState } from "react";

const riddleBank = {
  Easy: [
    { q: "What has keys but cannot open locks?", hint: "It makes music.", answer: "Piano" },
    { q: "What gets wetter as it dries?", hint: "You use it after a shower.", answer: "Towel" },
    { q: "What has a face and two hands but no arms or legs?", hint: "You check it to know the time.", answer: "Clock" },
    { q: "What has one eye but cannot see?", hint: "Used for sewing.", answer: "Needle" },
  ],
  Medium: [
    { q: "I speak without a mouth and hear without ears. What am I?", hint: "You hear me in mountains.", answer: "Echo" },
    { q: "The more you take, the more you leave behind. What are they?", hint: "You make them while walking.", answer: "Footsteps" },
    { q: "What can travel around the world while staying in one corner?", hint: "It is found on an envelope.", answer: "Stamp" },
    { q: "What has cities but no houses, forests but no trees, and rivers but no water?", hint: "You use it to navigate.", answer: "Map" },
  ],
  Hard: [
    { q: "I am always in front of you but cannot be seen. What am I?", hint: "It has not happened yet.", answer: "Future" },
    { q: "What disappears the moment you say its name?", hint: "You need it to hear clearly.", answer: "Silence" },
    { q: "A man looks at a photograph and says: 'Brothers and sisters I have none, but that man's father is my father's son.' Who is in the photograph?", hint: "My father's son is me.", answer: "His son" },
    { q: "What comes once in a minute, twice in a moment, but never in a thousand years?", hint: "Think about spelling.", answer: "The letter M" },
  ],
};

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "").trim();
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function Riddles({ onBack }) {
  const [level, setLevel] = useState("Easy");
  const [riddles, setRiddles] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [status, setStatus] = useState("start");

  const [bestScores, setBestScores] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("aaronRiddleBestScores") || "{}");
    } catch {
      return {};
    }
  });

  const current = riddles[index];

  function startGame(selectedLevel = level) {
    setLevel(selectedLevel);
    setRiddles(shuffle(riddleBank[selectedLevel]));
    setIndex(0);
    setScore(0);
    setAnswer("");
    setHintUsed(false);
    setRevealed(false);
    setStatus("playing");
  }

  function checkAnswer() {
    if (!answer.trim()) return;

    if (normalize(answer) === normalize(current.answer)) {
      setScore((previous) => previous + (hintUsed ? 5 : 10));
      setStatus("correct");
    } else {
      setStatus("wrong");
    }
  }

  function nextRiddle() {
    if (index === riddles.length - 1) {
      const updated = {
        ...bestScores,
        [level]: Math.max(bestScores[level] || 0, score),
      };

      setBestScores(updated);
      localStorage.setItem("aaronRiddleBestScores", JSON.stringify(updated));
      setStatus("finished");
      return;
    }

    setIndex((previous) => previous + 1);
    setAnswer("");
    setHintUsed(false);
    setRevealed(false);
    setStatus("playing");
  }

  if (status === "start") {
    return (
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-8">
        <button onClick={onBack} className="text-gray-400 mb-8">
          ← Back to Games
        </button>

        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-3xl font-bold mb-3">Riddle Challenge</h2>
        <p className="text-gray-400 mb-8">
          Think carefully. Every riddle has an answer!
        </p>

        <h3 className="font-semibold mb-4">Choose difficulty</h3>

        <div className="grid grid-cols-3 gap-3 mb-8">
          {["Easy", "Medium", "Hard"].map((item) => (
            <button
              key={item}
              onClick={() => setLevel(item)}
              className={`p-4 rounded-xl border ${
                level === item
                  ? "bg-purple-600/30 border-purple-400 text-purple-200"
                  : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          onClick={() => startGame()}
          className="w-full bg-purple-600 hover:bg-purple-500 py-4 rounded-xl font-semibold"
        >
          Start Riddles →
        </button>
      </div>
    );
  }

  if (status === "finished") {
    return (
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-10 text-center">
        <div className="text-6xl mb-5">🏆</div>
        <h2 className="text-3xl font-bold mb-3">Challenge Completed!</h2>
        <p className="text-gray-400 mb-5">{level} difficulty</p>

        <p className="text-5xl font-bold text-purple-300 mb-2">
          {score} points
        </p>

        <p className="text-yellow-300 mb-8">
          🏆 Best Score: {bestScores[level] || 0} points
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => startGame()} className="bg-purple-600 px-6 py-3 rounded-xl">
            Play Again
          </button>
          <button onClick={() => setStatus("start")} className="bg-white/10 px-6 py-3 rounded-xl">
            Change Difficulty
          </button>
          <button onClick={onBack} className="text-gray-400 px-4">
            Back to Games
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-8">
      <div className="flex justify-between mb-8">
        <button onClick={onBack} className="text-gray-400">
          ← Exit
        </button>
        <span className="text-purple-300">{level}</span>
      </div>

      <div className="flex justify-between text-sm text-gray-400 mb-3">
        <span>Riddle {index + 1} of {riddles.length}</span>
        <span>Score: {score}</span>
      </div>

      <div className="h-2 bg-white/10 rounded-full mb-8">
        <div
          className="h-2 bg-purple-500 rounded-full"
          style={{ width: `${((index + 1) / riddles.length) * 100}%` }}
        />
      </div>

      <h2 className="text-2xl font-bold mb-8">{current.q}</h2>

      <input
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && status === "playing") checkAnswer();
        }}
        disabled={status !== "playing"}
        placeholder="Type your answer..."
        className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-4 mb-4 outline-none focus:border-purple-400"
      />

      {status === "playing" && (
        <div className="flex flex-wrap gap-3 mb-6">
          <button onClick={checkAnswer} className="bg-purple-600 px-5 py-3 rounded-xl">
            Submit Answer
          </button>

          <button
            onClick={() => setHintUsed(true)}
            disabled={hintUsed}
            className="bg-white/10 px-5 py-3 rounded-xl disabled:opacity-40"
          >
            💡 {hintUsed ? "Hint Used" : "Show Hint"}
          </button>

          <button
            onClick={() => {
              setRevealed(true);
              setStatus("revealed");
            }}
            className="text-gray-400 px-3"
          >
            Reveal Answer
          </button>
        </div>
      )}

      {hintUsed && (
        <p className="text-yellow-300 text-sm mb-4">
          💡 Hint: {current.hint}
        </p>
      )}

      {status !== "playing" && (
        <div className="rounded-xl bg-white/5 p-5 mb-5">
          <p className={status === "correct" ? "text-green-300" : "text-red-300"}>
            {status === "correct"
              ? "Correct! Brilliant! 🎉"
              : revealed
              ? "Answer revealed:"
              : "Not quite! Here's the answer:"}
          </p>
          <p className="font-bold mt-2">{current.answer}</p>

          <button
            onClick={nextRiddle}
            className="w-full mt-5 bg-purple-600 py-3 rounded-xl font-semibold"
          >
            {index === riddles.length - 1 ? "See Results" : "Next Riddle →"}
          </button>
        </div>
      )}
    </div>
  );
}
