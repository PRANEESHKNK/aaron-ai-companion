
import { useEffect, useMemo, useState } from "react";

import {
  getPlannerTasks,
  createPlannerTask,
  updatePlannerTask,
  updatePlannerTaskCompletion,
  deletePlannerTask,
  suggestPlannerTask,
} from "../services/api";

// Get today's date in local timezone
function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 10);
}

export default function DailyPlanner() {
  // Task data
  const [tasks, setTasks] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionTaskId, setActionTaskId] = useState(null);
  const [error, setError] = useState("");

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(getToday());
  const [time, setTime] = useState("09:00");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Personal");

  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [aiRequest, setAiRequest] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiError, setAiError] = useState("");
  const today = getToday();

  // =====================================
  // LOAD TASKS FROM BACKEND
  // =====================================

  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true);
        setError("");

        const data = await getPlannerTasks();

        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.message || "Unable to load tasks.");
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, []);

  // =====================================
  // STATISTICS
  // =====================================

  const completed = tasks.filter(
    (task) => task.completed
  ).length;

  const pending = tasks.length - completed;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  // =====================================
  // FILTER AND SORT TASKS
  // =====================================

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (filter === "Completed") {
          return task.completed;
        }

        if (filter === "Pending") {
          return !task.completed;
        }

        if (filter === "Today") {
          return task.date === today;
        }

        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return Number(a.completed) - Number(b.completed);
        }

        const dateA =
          String(a.date || "") + " " + String(a.time || "");

        const dateB =
          String(b.date || "") + " " + String(b.time || "");

        return dateA.localeCompare(dateB);
      });
  }, [tasks, filter, today]);

  // =====================================
  // RESET FORM
  // =====================================

  function resetForm() {
    setTitle("");
    setDescription("");
    setDate(today);
    setTime("09:00");
    setPriority("Medium");
    setCategory("Personal");
    setEditingId(null);
  }

  // =====================================
  // CREATE / UPDATE TASK
  // =====================================

  async function saveTask(event) {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      date: date,
      time: time,
      priority: priority,
      category: category,
    };

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        const response = await updatePlannerTask(
          editingId,
          taskData
        );

        setTasks((previous) =>
          previous.map((task) =>
            task.id === editingId
              ? response.task
              : task
          )
        );
      } else {
        const response = await createPlannerTask(taskData);

        setTasks((previous) => [
          ...previous,
          response.task,
        ]);
      }

      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  }
  const handleAISuggestion = async (e) => {
    e.preventDefault();

    if (!aiRequest.trim()) return;

    try {
      setAiLoading(true);
      setAiError("");
      setAiSuggestion(null);

      const response = await suggestPlannerTask(aiRequest);

      setAiSuggestion(response.suggestion);
    } catch (err) {
      setAiError(err.message || "Unable to generate suggestion.");
    } finally {
      setAiLoading(false);
    }
  };
  // =====================================
  // EDIT TASK
  // =====================================
  const approveAISuggestion = async () => {
    if (!aiSuggestion) return;

    try {
      setSaving(true);
      setAiError("");

      const taskData = {
        title: aiSuggestion.title,
        description: aiSuggestion.description,
        date: aiSuggestion.date,
        time: aiSuggestion.time,
        priority: aiSuggestion.priority,
        category: "General",
      };

      const response = await createPlannerTask(taskData);

      setTasks((previous) => [
        ...previous,
        response.task,
      ]);

      setAiSuggestion(null);
      setAiRequest("");

    } catch (err) {
      setAiError(err.message || "Unable to approve task.");
    } finally {
      setSaving(false);
    }
  };
  function editTask(task) {
    setTitle(task.title);
    setDescription(task.description || "");
    setDate(task.date || today);
    setTime(task.time || "09:00");
    setPriority(task.priority);
    setCategory(task.category);
    setEditingId(task.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =====================================
  // COMPLETE / REOPEN TASK
  // =====================================

  async function toggleTask(task) {
    try {
      setActionTaskId(task.id);
      setError("");

      const response = await updatePlannerTaskCompletion(
        task.id,
        !task.completed
      );

      setTasks((previous) =>
        previous.map((item) =>
          item.id === task.id
            ? response.task
            : item
        )
      );
    } catch (err) {
      setError(
        err.message || "Unable to update task completion."
      );
    } finally {
      setActionTaskId(null);
    }
  }

  // =====================================
  // DELETE TASK
  // =====================================

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) {
      return;
    }

    try {
      setActionTaskId(id);
      setError("");

      await deletePlannerTask(id);

      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    } finally {
      setActionTaskId(null);
    }
  }

  // =====================================
  // FORMAT DATE
  // =====================================

  function formatDate(value) {
    if (!value) {
      return "No date";
    }

    return new Date(
      String(value) + "T00:00:00"
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // =====================================
  // PRIORITY STYLES
  // =====================================

  const priorityStyles = {
    High: "text-red-300 bg-red-500/10 border-red-500/20",
    Medium: "text-yellow-300 bg-yellow-500/10 border-yellow-500/20",
    Low: "text-green-300 bg-green-500/10 border-green-500/20",
  };

  // =====================================
  // UI
  // =====================================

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

      {/* Error Message */}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4 mb-6 flex justify-between items-center gap-3">

          <p>{error}</p>

          <button
            onClick={() => setError("")}
            className="text-red-200 hover:text-white"
          >
            ✕
          </button>

        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

        {[
          {
            label: "Total Tasks",
            value: tasks.length,
            icon: "📋",
          },
          {
            label: "Completed",
            value: completed,
            icon: "✅",
          },
          {
            label: "Pending",
            value: pending,
            icon: "⏳",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-[#171423] border border-white/10 rounded-2xl p-5"
          >

            <div className="flex justify-between">

              <p className="text-gray-400 text-sm">
                {item.label}
              </p>

              <span>{item.icon}</span>

            </div>

            <p className="text-3xl font-bold mt-3">
              {item.value}
            </p>

          </div>
        ))}

      </div>

      {/* Progress */}

      <div className="bg-[#171423] border border-white/10 rounded-2xl p-6 mb-8">

        <div className="flex justify-between mb-3">

          <h3 className="font-semibold">
            Daily Progress
          </h3>

          <span className="text-purple-300 font-bold">
            {progress}%
          </span>

        </div>

        <div className="h-3 bg-white/10 rounded-full overflow-hidden">

          <div
            className="h-full bg-purple-500 rounded-full transition-all"
            style={{ width: progress + "%" }}
          />

        </div>

        <p className="text-gray-500 text-sm mt-3">
          {completed} of {tasks.length} tasks completed
        </p>

      </div>
      {/* AI TASK PLANNER */}

      <div className="bg-[#171423] border border-purple-500/30 rounded-2xl p-6 mb-8">

        <h2 className="text-xl font-bold text-purple-300 mb-2">
          ✨ Ask Aaron to Plan
        </h2>

        <p className="text-gray-400 text-sm mb-4">
          Describe what you need to accomplish. Aaron will suggest a schedule.
        </p>

        <form onSubmit={handleAISuggestion}>

          <textarea
            value={aiRequest}
            onChange={(e) => setAiRequest(e.target.value)}
            placeholder="Example: I want to study Python for 2 hours tomorrow morning..."
            rows={3}
            className="w-full bg-[#0B0914] border border-white/10 rounded-xl p-3 mb-4 outline-none focus:border-purple-400 resize-none"
          />

          <button
            type="submit"
            disabled={aiLoading || !aiRequest.trim()}
            className="bg-purple-600 hover:bg-purple-500 px-5 py-3 rounded-xl font-semibold disabled:opacity-50"
          >
            {aiLoading ? "Aaron is thinking..." : "✨ Generate Schedule"}
          </button>

        </form>

        {aiError && (
          <p className="text-red-400 mt-3 text-sm">
            {aiError}
          </p>
        )}

        {aiSuggestion && (

          <div className="mt-6 p-5 bg-[#0B0914] rounded-xl border border-purple-500/30">

            <h3 className="text-lg font-bold text-purple-300 mb-4">
              Aaron's Proposed Schedule
            </h3>

            <p className="text-white mb-2">
              <strong>Task:</strong> {aiSuggestion.title}
            </p>

            <p className="text-gray-300 mb-2">
              <strong>Description:</strong> {aiSuggestion.description}
            </p>

            <p className="text-gray-300 mb-2">
              <strong>Date:</strong> {aiSuggestion.date || "Not specified"}
            </p>

            <p className="text-gray-300 mb-2">
              <strong>Time:</strong> {aiSuggestion.time || "Not specified"}
            </p>

            <p className="text-gray-300 mb-2">
              <strong>Duration:</strong> {aiSuggestion.duration_minutes} minutes
            </p>

            <p className="text-gray-300 mb-2">
              <strong>Priority:</strong> {aiSuggestion.priority}
            </p>

            <p className="text-gray-400 text-sm mt-3">
              {aiSuggestion.reasoning}
            </p>

            <div className="flex gap-3 mt-5">

              <button
                onClick={approveAISuggestion}
                disabled={saving}
                className="bg-green-600 hover:bg-green-500 px-5 py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                {saving ? "Saving..." : "✓ Approve & Add"}
              </button>

              <button
                onClick={() => setAiSuggestion(null)}
                className="bg-white/10 hover:bg-white/20 px-5 py-3 rounded-xl"
              >
                Reject
              </button>

            </div>

          </div>

        )}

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

          {/* Title */}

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

          {/* Description */}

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

          {/* Date */}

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

          {/* Time */}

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

          {/* Priority */}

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

          {/* Category */}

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

        {/* Buttons */}

        <div className="flex gap-3 mt-6">

          <button
            type="submit"
            disabled={saving}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 px-6 py-3 rounded-xl font-semibold"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Task"
                : "Add Task"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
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

          <h2 className="text-xl font-bold">
            Your Tasks
          </h2>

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

          {loading ? (

            <div className="text-center py-12 text-purple-300">
              Loading your tasks...
            </div>

          ) : filteredTasks.length === 0 ? (

            <div className="text-center py-12">

              <div className="text-5xl mb-4">
                📝
              </div>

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
                className={
                  "border border-white/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 " +
                  (task.completed ? "opacity-60" : "")
                }
              >

                {/* Task Details */}

                <div className="flex items-start gap-3 min-w-0">

                  <input
                    type="checkbox"
                    checked={Boolean(task.completed)}
                    disabled={actionTaskId === task.id}
                    onChange={() => toggleTask(task)}
                    className="mt-1 accent-purple-500 w-4 h-4"
                  />

                  <div className="min-w-0">

                    <h3
                      className={
                        "font-semibold " +
                        (task.completed
                          ? "line-through text-gray-500"
                          : "")
                      }
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-sm text-gray-400 mt-1">
                        {task.description}
                      </p>
                    )}

                    <p className="text-xs text-gray-500 mt-2">
                      📅 {formatDate(task.date)} · 🕒 {task.time || "No time"} · {task.category}
                    </p>

                  </div>

                </div>

                {/* Task Actions */}

                <div className="flex items-center gap-2 shrink-0">

                  <span
                    className={
                      "text-xs px-3 py-1 rounded-full border " +
                      (priorityStyles[task.priority] || "")
                    }
                  >
                    {task.priority}
                  </span>

                  <button
                    onClick={() => editTask(task)}
                    disabled={actionTaskId === task.id}
                    className="text-blue-300 hover:text-blue-200 px-2 disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteTask(task.id)}
                    disabled={actionTaskId === task.id}
                    className="text-red-300 hover:text-red-200 px-2 disabled:opacity-50"
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

      </div>

      {/* Footer */}

      <p className="text-center text-gray-500 text-xs mt-6">
        Your planner tasks are stored in the Aaron database.
      </p>

    </div>
  );
}
