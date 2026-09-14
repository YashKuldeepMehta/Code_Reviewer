import ScoreBadge from "./ScoreBadge";

export default function ReportSidebar({ report }) {
  const severityCounts = report.files
    .flatMap((f) => f.issues || [])
    .reduce((acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    }, {});

  const SEVERITY_ORDER = ["critical", "high", "medium", "low"];
  const SEVERITY_COLORS = {
    critical: "text-red-400",
    high: "text-orange-400",
    medium: "text-amber-400",
    low: "text-slate-400",
  };

  return (
    <aside className="w-full lg:w-80 shrink-0 space-y-4 lg:sticky lg:top-8 lg:self-start">
      {/* Score */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Overall Score
        </p>
        <div className="mt-3 flex justify-center">
          <ScoreBadge score={report.overallScore} size="lg" />
        </div>
      </div>

      {/* Stats */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-white">{report.totalFiles}</p>
            <p className="text-xs text-slate-500">Files reviewed</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{report.totalIssues}</p>
            <p className="text-xs text-slate-500">Issues found</p>
          </div>
        </div>

        {SEVERITY_ORDER.some((sev) => severityCounts[sev] > 0) && (
          <div className="mt-5 space-y-2 border-t border-slate-800 pt-4">
            {SEVERITY_ORDER.map(
              (sev) =>
                severityCounts[sev] > 0 && (
                  <div key={sev} className="flex items-center justify-between text-sm">
                    <span className={`capitalize ${SEVERITY_COLORS[sev]}`}>{sev}</span>
                    <span className="font-medium text-slate-300">{severityCounts[sev]}</span>
                  </div>
                )
            )}
          </div>
        )}
      </div>

      {/* Recommendations */}
      {report.overallRecommendations?.length > 0 && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-amber-400">
            Recommendations
          </p>
          <ul className="space-y-2.5">
            {report.overallRecommendations.map((rec, i) => (
              <li key={i} className="text-sm leading-relaxed text-slate-300">
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Files
        </p>
        <ul className="space-y-1.5">
          {report.files.map((file, i) => {
            const issueCount = file.issues?.length || 0;
            return (
              <li key={i}>
                
                 <a href={`#file-${i}`}
                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition"
                >
                  <span className="truncate font-mono text-xs">
                    {file.filename.split("/").pop()}
                  </span>
                  {issueCount > 0 && (
                    <span className="shrink-0 rounded-full bg-slate-800 px-1.5 py-0.5 text-xs text-slate-400">
                      {issueCount}
                    </span>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}