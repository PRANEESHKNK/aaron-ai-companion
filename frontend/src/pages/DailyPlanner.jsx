
import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "aaronDailyPlannerTasks";

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

export default function DailyPlanner() {
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(getToday());
  const [time, setTime] = useState("09:00");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Personal");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const today = getToday();

  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (filter === "Completed") return task.completed;
        if (filter === "Pending") return !task.completed;
        if (filter === "Today") return task.date === today;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return Number(a.completed) - Number(b.completed);
        }
        return `${a.date} ${a.time}`.localeCompare(
          `${b.date} ${b.time}`
        );
      });
  }, [tasks, filter, today]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setDate(today);
    setTime("09:00");
    setPriority("Medium");
    setCategory("Personal");
    setEditingId(null);
  }

  function saveTask(event) {
    event.preventDefault();

    if (!title.trim()) return;

    if (editingId) {
      setTasks((previous) =>
        previous.map((task) =>
          task.id === editingId
            ? {
                ...task,
                title: title.trim(),
                description: description.trim(),
                date,
                time,
                priority,
                category,
              }
            : task
        )
      );
    } else {
      const newTask = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        date,
        time,
        priority,
        category,
        completed: false,
        createdAt: new Date().toISOString(),
      };

      setTasks((previous) => [...previous, newTask]);
    }

    resetForm();
  }

  function editTask(task) {
    setTitle(task.title);
    setDescription(task.description);
    setDate(task.date);
    setTime(task.time);
    setPriority(task.priority);
    setCategory(task.category);
    setEditingId(task.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleTask(id) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;

    setTasks((previous) =>
      previous.filter((task) => task.id !== id)
    );

    if (editingId === id) resetForm();
  }

  function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  const priorityStyles = {
    High: "text-red-300 bg-red-500/10 border-red-500/20",
    Medium: "text-yellow-300 bg-yellow-500/10 border-yellow-500/20",
    Low: "text-green-300 bg-green-500/10 border-green-500/20",
  };

  return (
    <div className="max-w-6xl mx-auto text-white">

      {/* Heading */}
      <div className="mb-8">
        <p className="text-purple-400 text-sm uppercase tracking-widest font-semibold mb-2">
          Plan · Focus · Achieve
        </p>

        <h1 className="text-3xl md:text-4xl font-bold">
          Daily Planner <span className="text-purple-400">📅</span>
        </h1>

        <p className="text-gray-400 mt-2">
          Organize your day and make every task count.
        </p>

        <p className="text-purple-300 mt-3 text-sm">
          Today · {formatDate(today)}
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Tasks", value: tasks.length, icon: "📋" },
          { label: "Completed", value: completed, icon: "✅" },
          { label: "Pending", value: pending, icon: "⏳" },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-[#171423] border border-white/10 rounded-2xl p-5"
          >
            <div className="flex justify-between">
              <p className="text-gray-400 text-sm">{item.label}</p>
              <span>{item.icon}</span>
            </div>

            <p className="text-3xl font-bold mt-3">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="bg-[#171423] border border-white/10 rounded-2xl p-6 mb-8">
        <div className="flex justify-between mb-3">
          <h3 className="font-semibold">Daily Progress</h3>
          <span className="text-purple-300 font-bold">{progress}%</span>
        </div>

        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-purple-500 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-gray-500 text-sm mt-3">
          {completed} of {tasks.length} tasks completed
        </p>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={saveTask}
        className="bg-[#171423] border border-white/10 rounded-2xl p-6 mb-8"
      >
        <h2 className="text-xl font-bold mb-5">
          {editingId ? "✏️ Edit Task" : "➕ Create a Task"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="md:col-span-2">
            <label className="block text-sm text-gray-400 mb-2">
              Task Title *
            </label>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you need to accomplish?"
              className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-3 outline-none focus:border-purple-400"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-gray-400 mb-2">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add some details..."
              rows={2}
              className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-3 outline-none focus:border-purple-400 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Date
            </label>

            <input
              type="date"
              min={today}
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Time
            </label>

            <input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Priority
            </label>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-3"
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-3"
            >
              <option>Personal</option>
              <option>Study</option>
              <option>Work</option>
              <option>Health</option>
              <option>Other</option>
            </select>
          </div>

        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl font-semibold"
          >
            {editingId ? "Update Task" : "Add Task"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-white/10 px-6 py-3 rounded-xl"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Task List */}
      <div className="bg-[#171423] border border-white/10 rounded-2xl p-6">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <h2 className="text-xl font-bold">Your Tasks</h2>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-[#0B0914] border border-white/10 rounded-xl px-4 py-2"
          >
            <option>All</option>
            <option>Today</option>
            <option>Pending</option>
            <option>Completed</option>
          </select>
        </div>

        <div className="space-y-3">

          {filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">📝</div>
              <p className="text-gray-300 font-semibold">
                No tasks found
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Add a task to get your day started!
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`border border-white/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  task.completed ? "opacity-60" : ""
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="mt-1 accent-purple-500 w-4 h-4"
                  />

                  <div className="min-w-0">
                    <h3 className={`font-semibold ${
                      task.completed ? "line-through text-gray-500" : ""
                    }`}>
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-sm text-gray-400 mt-1">
                        {task.description}
                      </p>
                    )}

                    <p className="text-xs text-gray-500 mt-2">
                      📅 {formatDate(task.date)} · 🕒 {task.time} · {task.category}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs px-3 py-1 rounded-full border ${priorityStyles[task.priority]}`}>
                    {task.priority}
                  </span>

                  <button
                    onClick={() => editTask(task)}
                    className="text-blue-300 hover:text-blue-200 px-2"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-red-300 hover:text-red-200 px-2"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}

        </div>
      </div>

      <p className="text-center text-gray-500 text-xs mt-6">
        Your planner data is saved locally in this browser.
      </p>

    </div>
  );
}
