import DifficultyBadge from "./DifficultyBadge";

interface Problem {
  id: string;
  number: number;
  difficulty: string;
  videoUrl: string;
}

interface Props {
  problem: Problem;
  solved: boolean;
}

/** Video + problem stats (no chat — chat is mounted once from Problem.tsx). */
export default function ProblemMeta({ problem, solved }: Props) {
  return (
    <div className="space-y-4">
      <div className="border border-gray-800 rounded-xl p-4 bg-gray-900/40">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Solution Video
        </p>
        <a
          href={problem.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center sm:justify-start gap-2 px-3 py-3 sm:py-2.5 min-h-[44px] bg-red-600/20 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-600/30 active:bg-red-600/40 transition-colors text-sm font-semibold"
        >
          <span aria-hidden>▶</span> NeetCode Solution
        </a>
      </div>

      <div className="border border-gray-800 rounded-xl p-4 bg-gray-900/40 text-sm space-y-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Problem Info
        </p>
        <div className="flex justify-between gap-4">
          <span className="text-gray-500 shrink-0">Number</span>
          <span className="text-white font-mono">#{problem.number}</span>
        </div>
        <div className="flex justify-between items-center gap-4">
          <span className="text-gray-500 shrink-0">Difficulty</span>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>
        <div className="flex justify-between items-center gap-4">
          <span className="text-gray-500 shrink-0">Status</span>
          <span
            className={`text-xs font-semibold ${solved ? "text-emerald-400" : "text-gray-600"}`}
          >
            {solved ? "✓ Solved" : "Unsolved"}
          </span>
        </div>
      </div>
    </div>
  );
}
