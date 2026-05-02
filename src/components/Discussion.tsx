import { useState, useRef, useEffect, type CSSProperties } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { relativeTime } from "../utils/codec";

interface Message {
  id: string;
  author: string;
  text: string;
  timestamp: number;
}

interface Props {
  problemId: string;
}

const COLORS = [
  "bg-indigo-500",
  "bg-purple-500",
  "bg-cyan-500",
  "bg-pink-500",
  "bg-emerald-500",
  "bg-orange-500",
  "bg-yellow-500",
  "bg-rose-500",
];

function avatarColor(name: string) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffffff;
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function Discussion({ problemId }: Props) {
  const [messages, setMessages] = useLocalStorage<Message[]>(
    `discussion_${problemId}`,
    []
  );
  const [displayName, setDisplayName] = useLocalStorage<string>(
    "display_name",
    ""
  );
  const [nameInput, setNameInput] = useState("");
  const [text, setText] = useState("");
  const [settingName, setSettingName] = useState(false);
  const [, setTick] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const MAX = 500;

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  const handlePost = () => {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX) return;
    if (!displayName) {
      setSettingName(true);
      return;
    }
    const msg: Message = {
      id: crypto.randomUUID(),
      author: displayName,
      text: trimmed,
      timestamp: Date.now(),
    };
    setMessages((prev) => [msg, ...prev]);
    setText("");
    textareaRef.current?.focus();
  };

  const handleSaveName = () => {
    const n = nameInput.trim().slice(0, 20);
    if (!n) return;
    setDisplayName(n);
    setSettingName(false);
    setNameInput("");
  };

  const handleDelete = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="mt-6 sm:mt-8">
      <h2 className="text-lg font-bold text-white mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
        <span className="flex items-center gap-2">
          <span className="text-indigo-400" aria-hidden>
            💬
          </span>
          Discussion
        </span>
        <span className="text-xs text-gray-500 font-normal sm:ml-0">
          (saved on your device only)
        </span>
      </h2>

      {/* Name set prompt */}
      {(settingName || !displayName) && (
        <div className="mb-4 bg-gray-800/60 border border-indigo-500/30 rounded-xl p-4">
          <p className="text-sm text-gray-300 mb-2">
            {settingName
              ? "Choose a display name to post:"
              : "Pick a display name to join the discussion:"}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={20}
              placeholder="Your name..."
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
              className="flex-1 min-h-[44px] bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-base sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={handleSaveName}
              className="min-h-[44px] px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm rounded-lg font-semibold transition-colors shrink-0"
            >
              Set Name
            </button>
          </div>
        </div>
      )}

      {/* Post box */}
      {displayName && !settingName && (
        <div className="mb-6 bg-gray-800/40 border border-gray-700 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <span
              className={`w-7 h-7 rounded-full ${avatarColor(displayName)} flex items-center justify-center text-white text-xs font-bold`}
            >
              {displayName[0].toUpperCase()}
            </span>
            <span className="text-sm text-gray-300">{displayName}</span>
            <button
              type="button"
              onClick={() => setSettingName(true)}
              className="ml-auto min-h-[44px] min-w-[44px] sm:min-w-0 px-2 text-xs text-gray-500 hover:text-gray-300 active:text-white transition-colors"
            >
              Change name
            </button>
          </div>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handlePost();
            }}
            placeholder="Share your approach… (Ctrl+Enter to post)"
            rows={3}
            maxLength={MAX}
            className="w-full min-h-[100px] bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-base sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none"
          />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-2 mt-3">
            <span
              className={`text-xs ${text.length > MAX * 0.9 ? "text-red-400" : "text-gray-500"}`}
            >
              {text.length}/{MAX}
            </span>
            <button
              type="button"
              onClick={handlePost}
              disabled={!text.trim()}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm rounded-lg font-semibold transition-colors"
            >
              Post
            </button>
          </div>
        </div>
      )}

      {/* Message list */}
      <div
        className="space-y-3 max-h-[min(50vh,28rem)] sm:max-h-[500px] overflow-y-auto pr-1 overscroll-contain"
        style={{ WebkitOverflowScrolling: "touch" } as CSSProperties}
      >
        {messages.length === 0 ? (
          <div className="text-center py-10 text-gray-600 text-sm">
            Be the first to comment on this problem!
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="flex gap-3 bg-gray-800/40 rounded-xl p-3 border border-gray-700/50 group"
            >
              <span
                className={`w-8 h-8 shrink-0 rounded-full ${avatarColor(msg.author)} flex items-center justify-center text-white text-sm font-bold`}
              >
                {msg.author[0].toUpperCase()}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-semibold text-white">
                    {msg.author}
                  </span>
                  <span className="text-xs text-gray-500">
                    {relativeTime(msg.timestamp)}
                  </span>
                  {msg.author === displayName && (
                    <button
                      type="button"
                      onClick={() => handleDelete(msg.id)}
                      className="ml-auto min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 px-2 text-xs text-gray-500 hover:text-red-400 md:opacity-0 md:group-hover:opacity-100 transition-all"
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-300 break-words whitespace-pre-wrap">
                  {msg.text}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
