
import { useEffect, useState } from "react";

const questionBank = {
  Hollywood: {
    Easy: [
      { q: "Who played Jack in Titanic?", options: ["Brad Pitt", "Leonardo DiCaprio", "Tom Cruise", "Johnny Depp"], answer: "Leonardo DiCaprio" },
      { q: "Which movie features the character Harry Potter?", options: ["Twilight", "Harry Potter", "The Hobbit", "Narnia"], answer: "Harry Potter" },
      { q: "What is the name of Batman's city?", options: ["Metropolis", "Gotham", "Star City", "Central City"], answer: "Gotham" },
      { q: "Which animated movie features Elsa?", options: ["Moana", "Frozen", "Coco", "Tangled"], answer: "Frozen" },
      { q: "Who plays Iron Man in the Marvel movies?", options: ["Chris Evans", "Chris Hemsworth", "Robert Downey Jr.", "Mark Ruffalo"], answer: "Robert Downey Jr." },
    ],
    Medium: [
      { q: "Who directed Inception?", options: ["Steven Spielberg", "Christopher Nolan", "James Cameron", "David Fincher"], answer: "Christopher Nolan" },
      { q: "What is the fictional African nation in Black Panther?", options: ["Genovia", "Wakanda", "Zamunda", "Sokovia"], answer: "Wakanda" },
      { q: "Which movie won Best Picture at the 2020 Oscars?", options: ["Joker", "1917", "Parasite", "Ford v Ferrari"], answer: "Parasite" },
      { q: "Who played Jack Sparrow?", options: ["Orlando Bloom", "Johnny Depp", "Jude Law", "Christian Bale"], answer: "Johnny Depp" },
      { q: "Which film features the quote 'Here's looking at you, kid'?", options: ["Casablanca", "The Godfather", "Psycho", "Rocky"], answer: "Casablanca" },
    ],
    Hard: [
      { q: "Who directed the movie Pulp Fiction?", options: ["Martin Scorsese", "Quentin Tarantino", "Ridley Scott", "Guy Ritchie"], answer: "Quentin Tarantino" },
      { q: "Which actor played the lead in The Revenant?", options: ["Matt Damon", "Leonardo DiCaprio", "Christian Bale", "Joaquin Phoenix"], answer: "Leonardo DiCaprio" },
      { q: "Which movie features the character Tyler Durden?", options: ["Se7en", "Fight Club", "Memento", "Shutter Island"], answer: "Fight Club" },
      { q: "Who composed the music for Interstellar?", options: ["Hans Zimmer", "John Williams", "Alan Silvestri", "Danny Elfman"], answer: "Hans Zimmer" },
      { q: "Which director made the film Parasite?", options: ["Bong Joon-ho", "Park Chan-wook", "Ang Lee", "Wong Kar-wai"], answer: "Bong Joon-ho" },
    ],
  },

  Music: {
    Easy: [
      { q: "Which singer is known as the King of Pop?", options: ["Elvis Presley", "Michael Jackson", "Prince", "Justin Bieber"], answer: "Michael Jackson" },
      { q: "Which band released Bohemian Rhapsody?", options: ["The Beatles", "Queen", "ABBA", "Coldplay"], answer: "Queen" },
      { q: "Which instrument has black and white keys?", options: ["Guitar", "Violin", "Piano", "Drums"], answer: "Piano" },
      { q: "Who sang Shape of You?", options: ["Ed Sheeran", "Shawn Mendes", "Bruno Mars", "Harry Styles"], answer: "Ed Sheeran" },
      { q: "Which singer released the album 1989?", options: ["Adele", "Taylor Swift", "Dua Lipa", "Rihanna"], answer: "Taylor Swift" },
    ],
    Medium: [
      { q: "Which band released the album Abbey Road?", options: ["Queen", "The Beatles", "Pink Floyd", "Oasis"], answer: "The Beatles" },
      { q: "Who is the lead vocalist of Coldplay?", options: ["Chris Martin", "Adam Levine", "Bono", "Dan Reynolds"], answer: "Chris Martin" },
      { q: "Which artist released the album After Hours?", options: ["Drake", "The Weeknd", "Post Malone", "Bruno Mars"], answer: "The Weeknd" },
      { q: "Which singer is associated with the song Rolling in the Deep?", options: ["Adele", "Beyoncé", "Sia", "Lady Gaga"], answer: "Adele" },
      { q: "Which music group released Viva La Vida?", options: ["Imagine Dragons", "Coldplay", "Maroon 5", "OneRepublic"], answer: "Coldplay" },
    ],
    Hard: [
      { q: "Which composer wrote The Four Seasons?", options: ["Mozart", "Vivaldi", "Beethoven", "Bach"], answer: "Vivaldi" },
      { q: "What was the title of Daft Punk's final studio album?", options: ["Discovery", "Random Access Memories", "Human After All", "Homework"], answer: "Random Access Memories" },
      { q: "Which artist released the album Lemonade?", options: ["Rihanna", "Beyoncé", "Alicia Keys", "Adele"], answer: "Beyoncé" },
      { q: "Which band recorded the album The Dark Side of the Moon?", options: ["Pink Floyd", "Led Zeppelin", "Queen", "The Rolling Stones"], answer: "Pink Floyd" },
      { q: "Who composed the soundtrack for The Lord of the Rings film trilogy?", options: ["Hans Zimmer", "Howard Shore", "John Williams", "James Horner"], answer: "Howard Shore" },
    ],
  },
};

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function EntertainmentQuiz({ onBack }) {
  const [category, setCategory] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Easy");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("start");

  const [bestScores, setBestScores] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("aaronEntertainmentBestScores") || "{}"
      );
    } catch {
      return {};
    }
  });

  const question = questions[current];

  useEffect(() => {
    if (status !== "playing") return;

    if (timeLeft <= 0) {
      setStatus("timeout");
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, timeLeft]);

  function startQuiz() {
    const selectedQuestions =
      category === "Mixed"
        ? [
            ...questionBank.Hollywood[difficulty],
            ...questionBank.Music[difficulty],
          ]
        : questionBank[category][difficulty];

    setQuestions(shuffle(selectedQuestions).slice(0, 5));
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
      const key = `${category}-${difficulty}`;

      const updated = {
        ...bestScores,
        [key]: Math.max(bestScores[key] || 0, score),
      };

      setBestScores(updated);

      localStorage.setItem(
        "aaronEntertainmentBestScores",
        JSON.stringify(updated)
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
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-8 text-white">

        <button onClick={onBack} className="text-gray-400 mb-8">
          ← Back to Games
        </button>

        <div className="text-5xl mb-4">🎬</div>

        <h2 className="text-3xl font-bold mb-3">
          Entertainment Quiz
        </h2>

        <p className="text-gray-400 mb-8">
          How well do you know movies and music?
        </p>

        <h3 className="font-semibold mb-4">Choose category</h3>

        <div className="grid grid-cols-3 gap-3 mb-8">
          {["Hollywood", "Music", "Mixed"].map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-xl p-4 border transition ${
                category === item
                  ? "bg-purple-600/30 border-purple-400 text-purple-200"
                  : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <h3 className="font-semibold mb-4">Choose difficulty</h3>

        <div className="grid grid-cols-3 gap-3 mb-8">
          {["Easy", "Medium", "Hard"].map((item) => (
            <button
              key={item}
              onClick={() => setDifficulty(item)}
              className={`rounded-xl p-4 border transition ${
                difficulty === item
                  ? "bg-purple-600/30 border-purple-400 text-purple-200"
                  : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          onClick={startQuiz}
          className="w-full bg-purple-600 hover:bg-purple-500 py-4 rounded-xl font-semibold"
        >
          Start Entertainment Quiz →
        </button>
      </div>
    );
  }

  if (status === "finished") {
    const key = `${category}-${difficulty}`;

    return (
      <div className="max-w-3xl mx-auto bg-[#171423] border border-white/10 rounded-3xl p-10 text-center text-white">

        <div className="text-6xl mb-5">🏆</div>

        <h2 className="text-3xl font-bold mb-3">
          Quiz Completed!
        </h2>

        <p className="text-gray-400 mb-6">
          {category} · {difficulty}
        </p>

        <p className="text-5xl font-bold text-purple-300 mb-3">
          {score}/{questions.length}
        </p>

        <p className="text-yellow-300 mb-8">
          🏆 Best Score: {bestScores[key] || 0}/{questions.length}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={startQuiz}
            className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl"
          >
            Play Again
          </button>

          <button
            onClick={() => setStatus("start")}
            className="bg-white/10 px-6 py-3 rounded-xl"
          >
            Change Settings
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

      <div className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="text-gray-400">
          ← Exit Quiz
        </button>

        <span className="text-purple-300 text-sm">
          {category} · {difficulty}
        </span>
      </div>

      <div className="flex justify-between text-sm text-gray-400 mb-3">
        <span>
          Question {current + 1} of {questions.length}
        </span>

        <span>Score: {score}</span>
      </div>

      <div className="h-2 bg-white/10 rounded-full mb-8">
        <div
          className="h-2 bg-purple-500 rounded-full transition-all"
          style={{
            width: `${((current + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-bold">Your question</h2>

        <span className={`font-bold ${
          timeLeft <= 5 ? "text-red-400" : "text-purple-300"
        }`}>
          ⏱ {timeLeft}s
        </span>
      </div>

      <h3 className="text-2xl font-semibold mb-8">
        {question.q}
      </h3>

      <div className="grid gap-3">
        {question.options.map((option, index) => {
          const isCorrect = option === question.answer;
          const isSelected = selected === option;

          let style = "bg-white/5 border-white/10 hover:border-purple-400/60";

          if (status === "answered" || status === "timeout") {
            if (isCorrect) {
              style = "bg-green-500/15 border-green-400 text-green-300";
            } else if (isSelected) {
              style = "bg-red-500/15 border-red-400 text-red-300";
            } else {
              style = "bg-white/5 border-white/10 opacity-60";
            }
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
            {current === questions.length - 1
              ? "See Results"
              : "Next Question →"}
          </button>
        </div>
      )}
    </div>
  );
}
