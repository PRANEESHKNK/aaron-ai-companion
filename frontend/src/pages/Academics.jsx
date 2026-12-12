
import { useEffect, useState } from "react";

import {
  uploadAcademicPDF,
  getAcademicDocuments,
  deleteAcademicDocument,
  askAcademicQuestion,
} from "../services/api";

const modules = [
  {
    icon: "🧠",
    title: "Smart Learning",
    description: "Understand difficult concepts with simple explanations and examples.",
  },
  {
    icon: "📝",
    title: "Quiz Generator",
    description: "Generate practice questions and test your understanding.",
  },
  {
    icon: "📇",
    title: "Flashcards",
    description: "Create revision cards and remember important concepts.",
  },
  {
    icon: "🎯",
    title: "Exam Preparation",
    description: "Organize exam topics, practice questions, and revision.",
  },
  {
    icon: "📊",
    title: "Learning Progress",
    description: "Track completed topics and monitor your learning progress.",
  },
];

function Academics() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState("");
  const [file, setFile] = useState(null);

  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState("document");
  const [messages, setMessages] = useState([]);

  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [asking, setAsking] = useState(false);

  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function loadDocuments() {
    try {
      setError("");
      const data = await getAcademicDocuments();

      setDocuments(data.documents || []);

      setSelectedDocument((current) => {
        if (
          current &&
          data.documents.some((doc) => doc.document_id === current)
        ) {
          return current;
        }

        return data.documents[0]?.document_id || "";
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDocuments(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  async function handleUpload() {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setStatus("");

      const result = await uploadAcademicPDF(file);

      await loadDocuments();

      setSelectedDocument(result.document_id);
      setMessages([]);
      setFile(null);
      setStatus(`Uploaded ${result.filename} successfully.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(documentId) {
    if (!window.confirm("Delete this document permanently?")) {
      return;
    }

    try {
      setError("");
      await deleteAcademicDocument(documentId);

      if (selectedDocument === documentId) {
        setSelectedDocument("");
        setMessages([]);
      }

      await loadDocuments();
      setStatus("Document deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAsk(event) {
    event.preventDefault();

    if (!selectedDocument) {
      setError("Please select a document first.");
      return;
    }

    if (!question.trim()) {
      return;
    }

    const currentQuestion = question.trim();

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: currentQuestion,
      },
    ]);

    setQuestion("");
    setAsking(true);
    setError("");

    try {
      const result = await askAcademicQuestion(
        selectedDocument,
        currentQuestion,
        mode
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources || [],
          mode: result.mode,
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setAsking(false);
    }
  }

  const activeDocument = documents.find(
    (doc) => doc.document_id === selectedDocument
  );

  return (
    <div className="space-y-8">

      {/* Welcome */}
      <section className="rounded-3xl border border-purple-500/20 bg-gradient-to-r from-purple-900/50 to-indigo-900/30 p-8">
        <p className="mb-3 text-purple-300">
          Your personal learning space
        </p>

        <h1 className="mb-4 text-3xl font-bold">
          Learn. Practice. Grow. 🎓
        </h1>

        <p className="max-w-2xl text-gray-300">
          Upload your study material and let Aaron help you
          understand, revise, and learn.
        </p>
      </section>

      {/* PDF Assistant */}
      <section className="rounded-3xl border border-purple-500/20 bg-[#171423] p-6 md:p-8">

        <div className="mb-6">
          <p className="mb-2 text-sm text-purple-300">
            AI POWERED LEARNING
          </p>

          <h2 className="text-2xl font-bold">
            📄 PDF Study Assistant
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Upload a PDF, select it, and ask Aaron anything about its contents.
          </p>
        </div>

        {/* Upload */}
        <div className="mb-6 rounded-2xl border border-dashed border-purple-500/40 bg-[#201A31] p-5">

          <label className="mb-3 block text-sm font-medium text-gray-200">
            Upload study material
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) =>
                setFile(event.target.files?.[0] || null)
              }
              className="min-w-0 flex-1 text-sm text-gray-300 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-600 file:px-4 file:py-2 file:text-white"
            />

            <button
              onClick={handleUpload}
              disabled={uploading || !file}
              className="rounded-xl bg-purple-600 px-6 py-3 font-medium transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload PDF"}
            </button>
          </div>

          <p className="mt-3 text-xs text-gray-500">
            PDF only · Maximum size 15 MB · Maximum 200 pages
          </p>
        </div>

        {/* Document selection */}
        <div className="mb-6">

          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">
              Your Documents
            </h3>

            <button
              onClick={loadDocuments}
              className="text-sm text-purple-300 hover:text-purple-200"
            >
              ↻ Refresh
            </button>
          </div>

          {loadingDocuments ? (
            <p className="text-sm text-gray-400">
              Loading documents...
            </p>
          ) : documents.length === 0 ? (
            <p className="rounded-xl bg-[#201A31] p-5 text-sm text-gray-400">
              No PDFs uploaded yet. Upload your first study document.
            </p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.document_id}
                  className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    selectedDocument === doc.document_id
                      ? "border-purple-500/60 bg-purple-500/10"
                      : "border-white/10 bg-[#201A31]"
                  }`}
                >
                  <button
                    onClick={() => {
                      setSelectedDocument(doc.document_id);
                      setMessages([]);
                      setError("");
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="break-words font-medium">
                      📕 {doc.filename}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {doc.page_count} pages ·{" "}
                      {doc.character_count.toLocaleString()} characters
                    </p>
                  </button>

                  <div className="flex items-center gap-3">
                    {selectedDocument === doc.document_id && (
                      <span className="text-xs text-purple-300">
                        Selected
                      </span>
                    )}

                    <button
                      onClick={() => handleDelete(doc.document_id)}
                      className="rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat */}
        <div className="overflow-hidden rounded-2xl border border-white/10">

          <div className="border-b border-white/10 bg-[#201A31] p-5">
            <h3 className="font-semibold">
              💬 Ask Aaron
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              {activeDocument
                ? `Selected: ${activeDocument.filename}`
                : "Select a PDF to start asking questions."}
            </p>
          </div>

          {/* Mode */}
          <div className="flex flex-wrap gap-2 border-b border-white/10 p-4">
            <button
              onClick={() => setMode("document")}
              className={`rounded-lg px-4 py-2 text-sm ${
                mode === "document"
                  ? "bg-purple-600 text-white"
                  : "bg-[#201A31] text-gray-400"
              }`}
            >
              Document Only
            </button>

            <button
              onClick={() => setMode("general")}
              className={`rounded-lg px-4 py-2 text-sm ${
                mode === "general"
                  ? "bg-purple-600 text-white"
                  : "bg-[#201A31] text-gray-400"
              }`}
            >
              General AI
            </button>
          </div>

          {/* Messages */}
          <div className="max-h-[450px] min-h-[220px] space-y-4 overflow-y-auto p-5">

            {messages.length === 0 && (
              <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                <span className="mb-3 text-4xl">✨</span>

                <p className="font-medium">
                  Hi! I'm Aaron.
                </p>

                <p className="mt-2 max-w-sm text-sm text-gray-400">
                  Select a document and ask me to explain concepts,
                  summarize projects, or prepare interview questions.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-wrap rounded-2xl p-4 text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-purple-600 text-white"
                      : "border border-white/10 bg-[#201A31] text-gray-200"
                  }`}
                >
                  {message.content}

                  {message.role === "assistant" &&
                    message.sources?.length > 0 && (
                      <p className="mt-3 border-t border-white/10 pt-2 text-xs text-purple-300">
                        Sources: Page{" "}
                        {message.sources.join(", ")}
                      </p>
                    )}
                </div>
              </div>
            ))}

            {asking && (
              <p className="text-sm text-purple-300">
                Aaron is thinking...
              </p>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleAsk}
            className="flex flex-col gap-3 border-t border-white/10 bg-[#201A31] p-4 sm:flex-row"
          >
            <input
              type="text"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask something about your PDF..."
              disabled={asking || !selectedDocument}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#171423] px-4 py-3 text-sm text-white outline-none focus:border-purple-500 disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={
                asking ||
                !selectedDocument ||
                !question.trim()
              }
              className="rounded-xl bg-purple-600 px-6 py-3 font-medium hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {asking ? "Thinking..." : "Ask Aaron"}
            </button>
          </form>

        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {status && (
          <p className="mt-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">
            {status}
          </p>
        )}

      </section>

      {/* Other learning modules */}
      <section>
        <h2 className="mb-5 text-2xl font-bold">
          More Learning Tools
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => (
            <div
              key={module.title}
              className="rounded-2xl border border-white/10 bg-[#171423] p-6"
            >
              <span className="text-3xl">
                {module.icon}
              </span>

              <h3 className="mt-4 font-semibold">
                {module.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                {module.description}
              </p>

              <span className="mt-4 inline-block rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1 text-xs text-purple-300">
                Coming Soon
              </span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

export default Academics;
