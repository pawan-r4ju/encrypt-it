import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import questions from "../data/questions.json";
import AuthBar from "../components/AuthBar";
import DifficultyBadge from "../components/DifficultyBadge";
import { useSolved } from "../context/SolvedContext";

const ALL_TOPICS = Array.from(
  new Set(questions.flatMap((q) => q.topics))
).sort();

type SortKey = "number" | "title" | "difficulty";
type SortDir = "asc" | "desc";

const DIFFICULTY_ORDER = { Easy: 0, Medium: 1, Hard: 2 };

export default function Home() {
  const { isSolved, toggleSolved, solved } = useSolved();
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<string>("All");
  const [topic, setTopic] = useState<string>("All");
  const [showSolved, setShowSolved] = useState<"All" | "Solved" | "Unsolved">(
    "All"
  );
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "number",
    dir: "asc",
  });

  const filtered = useMemo(() => {
    let list = [...questions];
    if (search.trim())
      list = list.filter((q) =>
        q.title.toLowerCase().includes(search.toLowerCase())
      );
    if (difficulty !== "All") list = list.filter((q) => q.difficulty === difficulty);
    if (topic !== "All") list = list.filter((q) => q.topics.includes(topic));
    if (showSolved === "Solved") list = list.filter((q) => isSolved(q.id));
    if (showSolved === "Unsolved") list = list.filter((q) => !isSolved(q.id));

    list.sort((a, b) => {
      let cmp = 0;
      if (sort.key === "number") cmp = a.number - b.number;
      else if (sort.key === "title") cmp = a.title.localeCompare(b.title);
      else if (sort.key === "difficulty")
        cmp =
          (DIFFICULTY_ORDER[a.difficulty as keyof typeof DIFFICULTY_ORDER] ??
            0) -
          (DIFFICULTY_ORDER[b.difficulty as keyof typeof DIFFICULTY_ORDER] ?? 0);
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [search, difficulty, topic, showSolved, sort, isSolved]);

  const handleSort = (key: SortKey) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
  };

  const sortIcon = (key: SortKey) => {
    if (sort.key !== key) return <span className="text-gray-600 ml-1">↕</span>;
    return (
      <span className="text-indigo-400 ml-1">
        {sort.dir === "asc" ? "↑" : "↓"}
      </span>
    );
  };

  const progress = Math.round((solved.length / questions.length) * 100);

  return (
    <div className="min-h-screen bg-gray-950 text-white pb-[max(1rem,env(safe-area-inset-bottom))]">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur sticky top-0 z-10 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-8 sm:h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-sm shrink-0">
              N
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg leading-tight truncate">
                NeetCode 75
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">Practice Problems</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto sm:justify-end">
            <AuthBar className="order-first sm:order-last" />
            <div className="text-left sm:text-right shrink-0">
              <p className="text-xs text-gray-500">Progress</p>
              <p className="text-sm font-semibold text-indigo-400">
                {solved.length}/{questions.length}
              </p>
            </div>
            <div className="flex-1 sm:flex-none sm:w-24 h-2.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden min-w-[80px]">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {/* Filters */}
        <div className="space-y-3 mb-5 sm:mb-6">
          <div className="relative">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none"
              aria-hidden
            >
              🔍
            </span>
            <input
              type="search"
              enterKeyHint="search"
              placeholder="Search problems..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-h-[44px] pl-9 pr-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-base sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="min-h-[44px] w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
              aria-label="Filter by difficulty"
            >
              <option>All</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>

            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="min-h-[44px] w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500 min-w-0"
              aria-label="Filter by topic"
            >
              <option value="All">All Topics</option>
              {ALL_TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>

            <select
              value={showSolved}
              onChange={(e) =>
                setShowSolved(e.target.value as "All" | "Solved" | "Unsolved")
              }
              className="min-h-[44px] w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
              aria-label="Filter by solved status"
            >
              <option>All</option>
              <option>Solved</option>
              <option>Unsolved</option>
            </select>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2 mb-4 sm:mb-5 text-xs sm:text-sm text-gray-500">
          <span>
            Showing{" "}
            <span className="text-white font-semibold">{filtered.length}</span>{" "}
            problems
          </span>
          {[
            { label: "Easy", color: "text-emerald-400" },
            { label: "Medium", color: "text-yellow-400" },
            { label: "Hard", color: "text-red-400" },
          ].map(({ label, color }) => (
            <span key={label} className="whitespace-nowrap">
              <span className={`${color} font-semibold`}>
                {questions.filter((q) => q.difficulty === label && isSolved(q.id)).length}
              </span>
              /{questions.filter((q) => q.difficulty === label).length}{" "}
              <span className={color}>{label}</span>
            </span>
          ))}
        </div>

        {/* Mobile: card list */}
        <ul className="md:hidden space-y-3">
          {filtered.length === 0 ? (
            <li className="text-center py-12 text-gray-600 text-sm">
              No problems match your filters.
            </li>
          ) : (
            filtered.map((q) => (
              <li
                key={q.id}
                className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 active:bg-gray-800/50 transition-colors"
              >
                <div className="flex gap-3">
                  <label className="flex items-start pt-0.5 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSolved(q.id)}
                      onChange={() => toggleSolved(q.id)}
                      className="w-5 h-5 rounded border-gray-600 accent-indigo-500 cursor-pointer mt-0.5"
                    />
                    <span className="sr-only">Mark {q.title} as solved</span>
                  </label>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Link
                        to={`/problem/${q.id}`}
                        className={`font-semibold text-[15px] leading-snug hover:text-indigo-400 transition-colors ${
                          isSolved(q.id)
                            ? "text-gray-500 line-through"
                            : "text-white"
                        }`}
                      >
                        <span className="text-gray-600 font-mono text-sm mr-1.5">
                          {q.number}
                        </span>
                        {q.title}
                      </Link>
                      <DifficultyBadge difficulty={q.difficulty} />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {q.topics.slice(0, 4).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopic(t)}
                          className="text-xs px-2 py-1 rounded-md bg-gray-800/80 text-gray-400 border border-gray-700/80 min-h-[32px] active:bg-indigo-600/20"
                        >
                          {t}
                        </button>
                      ))}
                      {q.topics.length > 4 && (
                        <span className="text-xs text-gray-600 self-center">
                          +{q.topics.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>

        {/* md+: table */}
        <div className="hidden md:block rounded-xl border border-gray-800 overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="bg-gray-900 border-b border-gray-800 text-gray-400 text-xs uppercase tracking-wider">
                <th className="w-12 px-3 lg:px-4 py-3 text-center">✓</th>
                <th
                  className="px-3 lg:px-4 py-3 text-left cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort("number")}
                >
                  # {sortIcon("number")}
                </th>
                <th
                  className="px-3 lg:px-4 py-3 text-left cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort("title")}
                >
                  Title {sortIcon("title")}
                </th>
                <th className="px-3 lg:px-4 py-3 text-left">Topics</th>
                <th
                  className="px-3 lg:px-4 py-3 text-left cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort("difficulty")}
                >
                  Difficulty {sortIcon("difficulty")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-600">
                    No problems match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((q) => (
                  <tr
                    key={q.id}
                    className="hover:bg-gray-800/40 transition-colors group"
                  >
                    <td className="px-3 lg:px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSolved(q.id)}
                        onChange={() => toggleSolved(q.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="w-4 h-4 rounded border-gray-600 accent-indigo-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-3 lg:px-4 py-3 text-gray-500 font-mono whitespace-nowrap">
                      {q.number}
                    </td>
                    <td className="px-3 lg:px-4 py-3 max-w-[240px] lg:max-w-none">
                      <Link
                        to={`/problem/${q.id}`}
                        className={`font-medium hover:text-indigo-400 transition-colors line-clamp-2 ${
                          isSolved(q.id) ? "text-gray-500 line-through" : "text-white"
                        }`}
                      >
                        {q.title}
                      </Link>
                    </td>
                    <td className="px-3 lg:px-4 py-3">
                      <div className="flex flex-wrap gap-1 max-w-[200px] lg:max-w-xs">
                        {q.topics.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTopic(t)}
                            className="text-xs px-2 py-0.5 rounded bg-gray-700/50 text-gray-400 hover:bg-indigo-600/20 hover:text-indigo-400 transition-colors"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 lg:px-4 py-3 whitespace-nowrap">
                      <DifficultyBadge difficulty={q.difficulty} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
