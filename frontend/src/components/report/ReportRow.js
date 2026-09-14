"use client";

import Link from "next/link";
import ScoreBadge from "./ScoreBadge";
import SeverityBadge from "./SeverityBadge";

export default function ReportRow({ report }) {
  const pr = report.pullRequestId;

  const severityCounts = report.files
    .flatMap((f) => f.issues)
    .reduce((acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    }, {});

  return (
    <Link
      href={`/reports/${report._id}`}
      className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 px-5 py-4 hover:border-slate-700 hover:bg-slate-800/50 transition"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-white">
            {pr?.title || "Untitled PR"}
          </span>
          {pr?.githubPrNumber && (
            <span className="shrink-0 text-sm text-slate-500">#{pr.githubPrNumber}</span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
          <span>{pr?.author}</span>
          <span>·</span>
          <span>
            {new Date(report.createdAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>

        {Object.keys(severityCounts).length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["critical", "high", "medium", "low"].map(
              (sev) =>
                severityCounts[sev] > 0 && (
                  <div key={sev} className="flex items-center gap-1">
                    <SeverityBadge severity={sev} />
                    <span className="text-xs text-slate-500">×{severityCounts[sev]}</span>
                  </div>
                )
            )}
          </div>
        )}
      </div>

      <ScoreBadge score={report.overallScore} />
    </Link>
  );
}