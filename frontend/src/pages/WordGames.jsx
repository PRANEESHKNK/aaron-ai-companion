
import { useState } from "react";

const wordBank = {
  Easy: [
    { word: "APPLE", hint: "A popular fruit" },
    { word: "TIGER", hint: "A striped wild animal" },
    { word: "MUSIC", hint: "You listen to this" },
    { word: "CLOUD", hint: "Found in the sky" },
    { word: "PLANT", hint: "A living green organism" },
    { word: "CHAIR", hint: "You sit on this" },
  ],

  Medium: [
    { word: "PYTHON", hint: "A popular programming language" },
    { word: "PLANET", hint: "Earth is one of these" },
    { word: "PUZZLE", hint: "Something you solve" },
    { word: "BRIDGE", hint: "Connects two places" },
    { word: "GUITAR", hint: "A musical instrument" },
    { word: "ENERGY", hint: "Power to do work" },
  ],

  Hard: [
    { word: "ALGORITHM", hint: "Step-by-step problem-solving procedure" },
    { word: "DATABASE", hint: "Organized collection of data" },
    { word: "KNOWLEDGE", hint: "Information and understanding" },
    { word: "DEVELOPER", hint: "Someone who builds software" },
    { word: "COMPUTING", hint: "Processing information using computers" },
    { word: "ARTIFICIAL", hint: "Not natural; often used in AI" },
  ],
};

function shuffleWord(word) {
  if (word.length < 2) return word;

  let shuffled = word;
  let attempts = 0;

  while (shuffled === word && attempts < 20) {
    shuffled = [...word]
      .sort(() => Math.random() - 0.5)
      .join("");

    attempts++;
  }

  return shuffled;
}

function shuffleQuestions(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function WordGames({ onBack }) {
  const [difficulty, setDifficulty] = useState("Easy");
  const [words, setWords] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [status, setStatus] = useState("start");

  const [bestScores, setBestScores] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("aaronWordBestScores") || "{}"
      );
    } catch {
      return {};
    }
  });

  const currentWord = words[current];

  function startGame(level = difficulty) {
    const selectedWords = shuffleQuestions(wordBank[level]);

    setDifficulty(level);

    setWords(
      selectedWords.map((item) => ({
        ...item,
        scrambled: shuffleWord(item.word),
      }))
    );

    setCurrent(0);
    setAnswer("");
    setScore(0);
    setHintUsed(false);
    setStatus("playing");
  }

  function checkAnswer() {
    if (!answer.trim() || status !== "playing") return;

    if (answer.trim().toUpperCase() === currentWord.word) {
      setScore((previous) => previous + (hintUsed ? 5 : 10));
      setStatus("correct");
    } else {
      setStatus("wrong");
    }
  }

  function nextWord() {
    if (current === words.length - 1) {
      const updated = {
        ...bestScores,
        [difficulty]: Math.max(
          bestScores[difficulty] || 0,
          score
        ),
      };

      setBestScores(updated);

      localStorage.setItem(
        "aaronWordBestScores",
        JSON.stringify(updated)
      );

      setStatus("finished");
      return;
    }

    setCurrent((previous) => previous + 1);
    setAnswer("");
    setHintUsed(false);
    setStatus("playing");
  }

  if (status === "start") {
    return (
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-8 text-white">

        <button onClick={onBack} className="text-gray-400 mb-8">
          ← Back to Games
        </button>

        <div className="text-5xl mb-4">🔤</div>

        <h2 className="text-3xl font-bold mb-3">
          Word Scramble
        </h2>

        <p className="text-gray-400 mb-8">
          Rearrange the letters and discover the hidden word!
        </p>

        <h3 className="font-semibold mb-4">
          Choose difficulty
        </h3>

        <div className="grid grid-cols-3 gap-3 mb-8">
          {["Easy", "Medium", "Hard"].map((level) => (
            <button
              key={level}
              onClick={() => setDifficulty(level)}
              className={`rounded-xl p-4 border transition ${
                difficulty === level
                  ? "bg-purple-600/30 border-purple-400 text-purple-200"
                  : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        <button
          onClick={() => startGame()}
          className="w-full bg-purple-600 hover:bg-purple-500 py-4 rounded-xl font-semibold"
        >
          Start Word Game →
        </button>

      </div>
    );
  }

  if (status === "finished") {
    return (
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-10 text-white text-center">

        <div className="text-6xl mb-5">🏆</div>

        <h2 className="text-3xl font-bold mb-3">
          Word Challenge Completed!
        </h2>

        <p className="text-gray-400 mb-6">
          {difficulty} difficulty
        </p>

        <p className="text-5xl font-bold text-purple-300 mb-3">
          {score} points
        </p>

        <p className="text-yellow-300 mb-8">
          🏆 Best Score: {bestScores[difficulty] || 0} points
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => startGame()}
            className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl"
          >
            Play Again
          </button>

          <button
            onClick={() => setStatus("start")}
            className="bg-white/10 px-6 py-3 rounded-xl"
          >
            Change Difficulty
          </button>

          <button
            onClick={onBack}
            className="text-gray-400 px-4"
          >
            Back to Games
          </button>
        </div>

      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-8 text-white">

      <div className="flex justify-between mb-8">
        <button onClick={onBack} className="text-gray-400">
          ← Exit Game
        </button>

        <span className="text-purple-300">
          {difficulty}
        </span>
      </div>

      <div className="flex justify-between text-sm text-gray-400 mb-3">
        <span>
          Word {current + 1} of {words.length}
        </span>

        <span>Score: {score}</span>
      </div>

      <div className="h-2 bg-white/10 rounded-full mb-8">
        <div
          className="h-2 bg-purple-500 rounded-full transition-all"
          style={{
            width: `${((current + 1) / words.length) * 100}%`,
          }}
        />
      </div>

      <p className="text-gray-400 text-sm mb-4">
        Rearrange these letters:
      </p>

      <div className="flex justify-center flex-wrap gap-2 mb-8">
        {currentWord.scrambled.split("").map((letter, index) => (
          <div
            key={`${letter}-${index}`}
            className="w-12 h-14 flex items-center justify-center rounded-xl
            bg-purple-600/20 border border-purple-400/30
            text-2xl font-bold text-purple-200"
          >
            {letter}
          </div>
        ))}
      </div>

      <input
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && status === "playing") {
            checkAnswer();
          }
        }}
        disabled={status !== "playing"}
        placeholder="Type the correct word..."
        className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-4 mb-5 outline-none focus:border-purple-400"
      />

      {status === "playing" && (
        <div className="flex flex-wrap gap-3 mb-6">

          <button
            onClick={checkAnswer}
            className="bg-purple-600 hover:bg-purple-500 px-5 py-3 rounded-xl"
          >
            Submit Answer
          </button>

          <button
            onClick={() => setHintUsed(true)}
            disabled={hintUsed}
            className="bg-white/10 px-5 py-3 rounded-xl disabled:opacity-40"
          >
            💡 {hintUsed ? "Hint Used" : "Show Hint"}
          </button>

        </div>
      )}

      {hintUsed && (
        <p className="text-yellow-300 text-sm mb-5">
          💡 Hint: {currentWord.hint}
        </p>
      )}

      {status !== "playing" && (
        <div className="bg-white/5 rounded-xl p-5">

          <p className={
            status === "correct"
              ? "text-green-300"
              : "text-red-300"
          }>
            {status === "correct"
              ? "Correct! Brilliant! 🎉"
              : `Not quite! The correct word is ${currentWord.word}.`}
          </p>

          <button
            onClick={nextWord}
            className="w-full mt-5 bg-purple-600 hover:bg-purple-500 py-3 rounded-xl font-semibold"
          >
            {current === words.length - 1
              ? "See Results"
              : "Next Word →"}
          </button>

        </div>
      )}

    </div>
  );
}
