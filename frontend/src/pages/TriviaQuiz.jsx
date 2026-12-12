
import { useEffect, useState } from "react";

const questionBank = {
  Easy: [
    { q: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Mercury"], answer: "Mars" },
    { q: "How many days are there in a leap year?", options: ["364", "365", "366", "367"], answer: "366" },
    { q: "Which language is primarily used for styling web pages?", options: ["HTML", "Python", "CSS", "Java"], answer: "CSS" },
    { q: "What is the capital of Japan?", options: ["Seoul", "Tokyo", "Beijing", "Bangkok"], answer: "Tokyo" },
    { q: "Which animal is known as the King of the Jungle?", options: ["Tiger", "Elephant", "Lion", "Leopard"], answer: "Lion" },
  ],
  Medium: [
    { q: "Which data structure follows FIFO?", options: ["Stack", "Queue", "Tree", "Graph"], answer: "Queue" },
    { q: "Who developed the theory of relativity?", options: ["Newton", "Einstein", "Tesla", "Darwin"], answer: "Einstein" },
    { q: "What does SQL stand for?", options: ["Structured Query Language", "Simple Question Language", "Sequential Query Logic", "System Query Language"], answer: "Structured Query Language" },
    { q: "Which is the largest ocean?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: "Pacific" },
    { q: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: "O(log n)" },
  ],
  Hard: [
    { q: "Which algorithm is commonly used to find shortest paths with non-negative edge weights?", options: ["Kruskal's", "Dijkstra's", "Merge Sort", "DFS"], answer: "Dijkstra's" },
    { q: "Which normal form removes partial dependencies?", options: ["1NF", "2NF", "3NF", "BCNF"], answer: "2NF" },
    { q: "What is the default port for HTTPS?", options: ["21", "80", "443", "8080"], answer: "443" },
    { q: "Which Python structure stores unique elements?", options: ["List", "Tuple", "Set", "Dictionary"], answer: "Set" },
    { q: "Which protocol is used to securely transfer web pages?", options: ["FTP", "HTTP", "HTTPS", "SMTP"], answer: "HTTPS" },
  ],
};
function shuffleQuestions(items) {
  return [...items].sort(() => Math.random() - 0.5);
}
export default function TriviaQuiz({ onBack }) {
  const [difficulty, setDifficulty] = useState("Easy");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("start");
  const [bestScores, setBestScores] = useState(() => {
    return JSON.parse(localStorage.getItem("aaronTriviaBestScores") || "{}");
    });

  const question = questions[current];

  useEffect(() => {
    if (status !== "playing") return;

    if (timeLeft <= 0) {
      setStatus("timeout");
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((time) => time - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, timeLeft]);

  function startQuiz(level = difficulty) {
    setDifficulty(level);
    setQuestions(shuffleQuestions(questionBank[level]));
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setTimeLeft(15);
    setStatus("playing");
  }

  function chooseAnswer(option) {
    if (status !== "playing") return;

    setSelected(option);

    if (option === question.answer) {
      setScore((previous) => previous + 1);
    }

    setStatus("answered");
  }

  function nextQuestion() {
    if (current === questions.length - 1) {
        const newBest = Math.max(bestScores[difficulty] || 0, score);

        const updatedScores = {
        ...bestScores,
        [difficulty]: newBest,
        };

        setBestScores(updatedScores);

        localStorage.setItem(
        "aaronTriviaBestScores",
        JSON.stringify(updatedScores)
        );

        setStatus("finished");
        return;
    }

    setCurrent((previous) => previous + 1);
    setSelected(null);
    setTimeLeft(15);
    setStatus("playing");
    }

  if (status === "start") {
    return (
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-8">
        <button onClick={onBack} className="text-gray-400 hover:text-white mb-8">
          ← Back to Games
        </button>

        <div className="text-5xl mb-4">🧠</div>
        <h2 className="text-3xl font-bold mb-2">Trivia Challenge</h2>
        <p className="text-gray-400 mb-8">
          Five questions. Fifteen seconds each. How much do you know?
        </p>

        <h3 className="font-semibold mb-4">Choose your difficulty</h3>

        <div className="grid grid-cols-3 gap-3 mb-8">
          {["Easy", "Medium", "Hard"].map((level) => (
            <button
              key={level}
              onClick={() => setDifficulty(level)}
              className={`rounded-xl p-4 border transition ${
                difficulty === level
                  ? "bg-purple-600/30 border-purple-400 text-purple-200"
                  : "bg-white/5 border-white/10 text-gray-400 hover:border-purple-400/50"
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        <button
          onClick={() => startQuiz()}
          className="w-full rounded-xl bg-purple-600 hover:bg-purple-500 py-4 font-semibold transition"
        >
          Start Quiz →
        </button>
      </div>
    );
  }

  if (status === "finished") {
    return (
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-10 text-center">
        <div className="text-6xl mb-5">
          {score >= 4 ? "🏆" : score >= 2 ? "👏" : "💜"}
        </div>
        <h2 className="text-3xl font-bold mb-3">Quiz Completed!</h2>
        <p className="text-gray-400 mb-6">{difficulty} difficulty</p>

        <p className="text-5xl font-bold text-purple-300 mb-2">
          {score}/{questions.length}
        </p>
        <p className="text-yellow-300 text-sm mb-6">
            🏆 Best Score: {bestScores[difficulty] || 0}/{questions.length}
        </p>
        <p className="text-gray-400 mb-8">
          {score === 5
            ? "Perfect score! Absolutely brilliant!"
            : score >= 3
            ? "Great job! Keep sharpening your mind."
            : "Good attempt! Try again and beat your score."}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => startQuiz()}
            className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl font-semibold"
          >
            Play Again
          </button>
          <button
            onClick={() => setStatus("start")}
            className="bg-white/10 hover:bg-white/15 px-6 py-3 rounded-xl"
          >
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
      <div className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="text-gray-400 hover:text-white">
          ← Exit Quiz
        </button>
        <span className="text-purple-300 text-sm">{difficulty}</span>
      </div>

      <div className="flex justify-between text-sm text-gray-400 mb-3">
        <span>Question {current + 1} of {questions.length}</span>
        <span>Score: {score}</span>
      </div>

      <div className="w-full bg-white/10 h-2 rounded-full mb-8 overflow-hidden">
        <div
          className="bg-purple-500 h-full transition-all"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-bold">Your question</h2>
        <span className={`font-bold ${timeLeft <= 5 ? "text-red-400" : "text-purple-300"}`}>
          ⏱ {timeLeft}s
        </span>
      </div>

      <h3 className="text-2xl font-semibold mb-8">{question.q}</h3>

      <div className="grid gap-3">
        {question.options.map((option, index) => {
          const isCorrect = option === question.answer;
          const isSelected = selected === option;

          let style = "bg-white/5 border-white/10 hover:border-purple-400/60";

          if (status === "answered" || status === "timeout") {
            if (isCorrect) style = "bg-green-500/15 border-green-400 text-green-300";
            else if (isSelected) style = "bg-red-500/15 border-red-400 text-red-300";
            else style = "bg-white/5 border-white/10 opacity-60";
          }

          return (
            <button
              key={option}
              disabled={status !== "playing"}
              onClick={() => chooseAnswer(option)}
              className={`w-full text-left border rounded-xl p-4 transition ${style}`}
            >
              <span className="text-gray-500 mr-3">
                {String.fromCharCode(65 + index)}.
              </span>
              {option}
            </button>
          );
        })}
      </div>

      {status !== "playing" && (
        <div className="mt-6">
          <p className="mb-4 text-sm text-gray-300">
            {status === "timeout"
              ? `Time's up! Correct answer: ${question.answer}`
              : selected === question.answer
              ? "Correct answer! 🎉"
              : `Not quite! Correct answer: ${question.answer}`}
          </p>

          <button
            onClick={nextQuestion}
            className="w-full bg-purple-600 hover:bg-purple-500 rounded-xl py-4 font-semibold"
          >
            {current === questions.length - 1 ? "See Results" : "Next Question →"}
          </button>
        </div>
      )}
    </div>
  );
}
