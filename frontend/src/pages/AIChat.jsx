import { useEffect, useRef, useState } from "react";
import {
  getChatHistory,
  sendChatMessage,
  clearChatHistory,
} from "../services/api";
export default function AIChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
async function handleClearChat() {
  const confirmed = window.confirm(
    "Are you sure you want to clear the entire conversation? Saved memories will not be deleted."
  );

  if (!confirmed) return;

  try {
    await clearChatHistory();
    setMessages([]);
    setError("");
  } catch (err) {
    setError(err.message || "Unable to clear chat history.");
  }
}
  // Load previous conversation
  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await getChatHistory();
        setMessages(response.messages || []);
      } catch (err) {
        setError(err.message || "Unable to load chat history.");
      }
    }

    loadHistory();
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Send message
  async function handleSend(event) {
    event.preventDefault();

    const message = input.trim();

    if (!message || loading) return;

    setInput("");
    setError("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: message,
      },
    ]);

    setLoading(true);

    try {
      const response = await sendChatMessage(message);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.reply,
        },
      ]);
    } catch (err) {
      setError(err.message || "Aaron couldn't respond.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] bg-[#171423] border border-white/10 rounded-2xl overflow-hidden">

      {/* Chat Header */}
<div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">

  <div className="flex items-center gap-3">
    <div className="w-11 h-11 rounded-full bg-purple-600/20 flex items-center justify-center text-2xl">
      ✨
    </div>

    <div>
      <h2 className="font-bold text-lg">Aaron</h2>
      <p className="text-green-400 text-xs">
        Your personal AI companion
      </p>
    </div>
  </div>

  <button
    onClick={handleClearChat}
    disabled={loading || messages.length === 0}
    className="shrink-0 text-red-400 hover:bg-red-500/10 border border-red-400/30 px-3 py-2 rounded-lg text-sm disabled:opacity-40"
  >
    🗑️ Clear Chat
  </button>

</div>
      {/* Messages */}

      <div className="flex-1 overflow-y-auto p-5 space-y-5">

        {messages.length === 0 && (

          <div className="h-full flex flex-col items-center justify-center text-center">

            <div className="text-5xl mb-4">✨</div>

            <h3 className="text-xl font-semibold mb-2">
              Hey! I'm Aaron.
            </h3>

            <p className="text-gray-400 max-w-md">
              I'm here to help you learn, plan, explore ideas
              and have meaningful conversations.
            </p>

          </div>

        )}

        {messages.map((message, index) => (

          <div
            key={index}
            className={
              message.role === "user"
                ? "flex justify-end"
                : "flex justify-start"
            }
          >

            <div
              className={
                message.role === "user"
                  ? "max-w-[80%] bg-purple-600 rounded-2xl rounded-br-sm p-4"
                  : "max-w-[80%] bg-[#252135] border border-white/10 rounded-2xl rounded-bl-sm p-4"
              }
            >

              <p className="text-xs text-purple-300 mb-2 font-semibold">
                {message.role === "user" ? "You" : "Aaron"}
              </p>

              <p className="text-sm text-gray-100 whitespace-pre-wrap break-words leading-7">
                {message.content}
              </p>

            </div>

          </div>

        ))}

        {loading && (

          <div className="flex justify-start">

            <div className="bg-[#252135] border border-white/10 rounded-2xl p-4">

              <p className="text-purple-300 text-sm">
                Aaron is thinking...
              </p>

              <div className="flex gap-1 mt-2">
                <span className="animate-bounce">●</span>
                <span className="animate-bounce [animation-delay:150ms]">●</span>
                <span className="animate-bounce [animation-delay:300ms]">●</span>
              </div>

            </div>

          </div>

        )}

        <div ref={messagesEndRef} />

      </div>

      {/* Error */}

      {error && (
        <p className="text-red-400 text-sm px-5 py-2">
          {error}
        </p>
      )}

      {/* Message Input */}

      <form
        onSubmit={handleSend}
        className="p-4 border-t border-white/10 flex gap-3"
      >

        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Message Aaron..."
          disabled={loading}
          className="flex-1 bg-[#0B0914] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-400 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-purple-600 hover:bg-purple-500 px-6 rounded-xl font-semibold disabled:opacity-50"
        >
          Send
        </button>

      </form>

    </div>
  );
}