import SeverityBadge from "./SeverityBadge";
import CategoryBadge from "./CategoryBadge";

export default function IssueCard({ issue }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={issue.severity} />
        <CategoryBadge category={issue.category} />
        {(issue.startLine || issue.endLine) && (
          <span className="ml-auto text-xs text-slate-500">
            L{issue.startLine}
            {issue.endLine && issue.endLine !== issue.startLine ? `–${issue.endLine}` : ""}
          </span>
        )}
      </div>

      <p className="mt-3 font-medium text-white">{issue.title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">{issue.description}</p>

      {issue.suggestion && (
        <div className="mt-3 rounded-lg bg-slate-900/60 p-3">
          <p className="text-xs font-medium text-slate-500">Suggestion</p>
          <p className="mt-1 text-sm text-slate-300">{issue.suggestion}</p>
        </div>
      )}

      {issue.suggestedCode && (
        <pre className="mt-3 overflow-x-auto rounded-lg bg-black/60 p-3 text-xs text-emerald-300">
          <code>{issue.suggestedCode}</code>
        </pre>
      )}
    </div>
  );
}