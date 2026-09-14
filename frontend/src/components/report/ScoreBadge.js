export default function ScoreBadge({ score, size = "md" }) {
  const getColorClasses = (score) => {
    if (score >= 80) return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    if (score >= 50) return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    return "bg-red-500/15 text-red-400 border-red-500/30";
  };

  const sizeClasses = size === "lg" ? "text-2xl px-4 py-2" : "text-sm px-2.5 py-1";
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg border font-bold ${sizeClasses} ${getColorClasses(
        score
      )}`}
    >
      {score}
    </span>
  );
}