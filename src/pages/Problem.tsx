import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useSyncExternalStore } from "react";
import questions from "../data/questions.json";
import AuthBar from "../components/AuthBar";
import DifficultyBadge from "../components/DifficultyBadge";
import Discussion from "../components/Discussion";
import ProblemMeta from "../components/ProblemMeta";
import MiscPanel from "../components/MiscPanel";
import { useSolved } from "../context/SolvedContext";

const LG_MEDIA = "(min-width: 1024px)";

function subscribeLg(cb: () => void) {
  const mq = window.matchMedia(LG_MEDIA);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getLgSnapshot() {
  return window.matchMedia(LG_MEDIA).matches;
}

function getLgServerSnapshot() {
  return false;
}

function renderDescription(text: string) {
  return text.split("\n").map((line, i) => {
    const formatted = line
      .replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-indigo-300 px-1 py-0.5 rounded text-xs font-mono break-words">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return (
      <p
        key={i}
        className="text-gray-300 leading-relaxed text-[15px] sm:text-base"
        dangerouslySetInnerHTML={{ __html: formatted }}
      />
    );
  });
}

export default function Problem() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isSolved, toggleSolved } = useSolved();
  const [hintsOpen, setHintsOpen] = useState(false);
  const isLg = useSyncExternalStore(subscribeLg, getLgSnapshot, getLgServerSnapshot);

  const problem = questions.find((q) => q.id === id);

  if (!problem) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="text-6xl mb-4">🤔</p>
        <h1 className="text-2xl font-bold text-white mb-2">Problem Not Found</h1>
        <p className="text-gray-500 mb-6">
          No problem with ID <code className="text-indigo-400">{id}</code> exists.
        </p>
        <Link
          to="/"
          className="px-5 py-3 min-h-[44px] inline-flex items-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold transition-colors"
        >
          Back to Problem List
        </Link>
      </div>
    );
  }

  const currentIndex = questions.findIndex((q) => q.id === id);
  const prevProblem = questions[currentIndex - 1];
  const nextProblem = questions[currentIndex + 1];
  const solved = isSolved(problem.id);

  const sidebarProblem = {
    id: problem.id,
    number: problem.number,
    difficulty: problem.difficulty,
    videoUrl: problem.videoUrl,
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white pb-[max(1rem,env(safe-area-inset-bottom))]">
      {/* Top nav */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur sticky top-0 z-10 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm shrink-0 min-h-[44px] min-w-[44px] sm:min-w-0 items-center -ml-2 pl-2"
            >
              <span aria-hidden>←</span>
              <span className="hidden sm:inline">Problem List</span>
              <span className="sm:hidden">List</span>
            </Link>
            <span className="text-gray-700 hidden sm:inline">|</span>
            <span className="text-gray-400 text-sm font-mono shrink-0">
              #{problem.number}
            </span>
            <span className="text-gray-500 text-sm truncate min-w-0 hidden sm:inline">
              {problem.title}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto sm:justify-end">
            <AuthBar className="w-full sm:w-auto sm:mr-1 order-first sm:order-none" />
            {prevProblem && (
              <button
                type="button"
                onClick={() => navigate(`/problem/${prevProblem.id}`)}
                className="flex-1 sm:flex-none px-3 py-2.5 min-h-[44px] text-sm bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg text-gray-300 hover:text-white transition-colors"
              >
                ← Prev
              </button>
            )}
            {nextProblem && (
              <button
                type="button"
                onClick={() => navigate(`/problem/${nextProblem.id}`)}
                className="flex-1 sm:flex-none px-3 py-2.5 min-h-[44px] text-sm bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg text-gray-300 hover:text-white transition-colors"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col lg:flex-row gap-6 lg:gap-8">
        <main className="flex-1 min-w-0 flex flex-col gap-6 sm:gap-8">
          {/* Title */}
          <div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight pr-0">
                <span className="text-gray-500 font-mono text-lg sm:text-xl mr-2">
                  {problem.number}.
                </span>
                {problem.title}
              </h1>
              <button
                type="button"
                onClick={() => toggleSolved(problem.id)}
                className={`shrink-0 w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-lg font-semibold text-sm transition-all ${
                  solved
                    ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 active:scale-[0.98]"
                    : "bg-gray-800 border border-gray-700 text-gray-400 hover:bg-emerald-600/20 hover:border-emerald-500/40 hover:text-emerald-400 active:scale-[0.98]"
                }`}
              >
                {solved ? "✓ Solved" : "Mark Solved"}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4">
              <DifficultyBadge difficulty={problem.difficulty} />
              {problem.topics.map((t) => (
                <span
                  key={t}
                  className="text-xs px-2.5 py-0.5 rounded-full bg-gray-800 border border-gray-700 text-gray-400"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Mobile / tablet: video + info + chat (single MiscPanel — desktop uses aside below) */}
          {!isLg && (
            <div className="space-y-4">
              <ProblemMeta problem={sidebarProblem} solved={solved} />
              <MiscPanel problemId={problem.id} />
            </div>
          )}

          {/* Description */}
          <div className="prose prose-invert max-w-none space-y-2">
            {renderDescription(problem.description)}
          </div>

          {/* Examples */}
          <div className="space-y-3">
            {problem.examples.map((ex, i) => (
              <div
                key={i}
                className="bg-gray-900 rounded-xl border border-gray-800 p-3 sm:p-4 overflow-x-auto"
              >
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Example {i + 1}
                </p>
                <div className="space-y-1 font-mono text-xs sm:text-sm min-w-0">
                  <p className="break-words whitespace-pre-wrap">
                    <span className="text-gray-500">Input:</span>{" "}
                    <span className="text-white">{ex.input}</span>
                  </p>
                  <p className="break-words whitespace-pre-wrap">
                    <span className="text-gray-500">Output:</span>{" "}
                    <span className="text-indigo-300">{ex.output}</span>
                  </p>
                  {ex.explanation && (
                    <p className="text-gray-400 text-xs mt-1 font-sans">
                      <span className="text-gray-500">Explanation:</span>{" "}
                      {ex.explanation}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Constraints */}
          <div>
            <p className="text-sm font-semibold text-gray-400 mb-2">
              Constraints
            </p>
            <ul className="space-y-1">
              {problem.constraints.map((c, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-400">
                  <span className="text-gray-700 shrink-0">•</span>
                  <code className="text-gray-300 font-mono text-xs break-words">
                    {c}
                  </code>
                </li>
              ))}
            </ul>
          </div>

          {/* Hints */}
          {problem.hints && problem.hints.length > 0 && (
            <div className="border border-gray-800 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setHintsOpen((o) => !o)}
                className="w-full flex items-center justify-between px-4 py-3.5 min-h-[44px] text-sm font-semibold text-gray-400 hover:text-white hover:bg-gray-800/40 active:bg-gray-800/60 transition-colors"
              >
                <span>💡 Hints ({problem.hints.length})</span>
                <span className="text-gray-600">{hintsOpen ? "▲" : "▼"}</span>
              </button>
              {hintsOpen && (
                <div className="px-4 pb-4 space-y-2 bg-gray-900/40">
                  {problem.hints.map((hint, i) => (
                    <div
                      key={i}
                      className="flex gap-2 text-sm text-gray-300 bg-gray-800/40 rounded-lg p-3"
                    >
                      <span className="text-indigo-400 font-bold shrink-0">
                        {i + 1}.
                      </span>
                      {hint}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <Discussion problemId={problem.id} />
        </main>

        {/* Desktop sidebar — one MiscPanel instance (not duplicated with mobile mount) */}
        {isLg && (
          <aside className="w-64 shrink-0">
            <div className="sticky top-[calc(5rem+env(safe-area-inset-top))] space-y-4">
              <ProblemMeta problem={sidebarProblem} solved={solved} />
              <MiscPanel problemId={problem.id} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
