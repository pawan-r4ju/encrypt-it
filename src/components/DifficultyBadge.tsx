interface Props {
  difficulty: string;
}

const colors: Record<string, string> = {
  Easy: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  Medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  Hard: "text-red-400 bg-red-400/10 border-red-400/30",
};

export default function DifficultyBadge({ difficulty }: Props) {
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${colors[difficulty] ?? "text-gray-400 bg-gray-400/10 border-gray-400/30"}`}
    >
      {difficulty}
    </span>
  );
}
