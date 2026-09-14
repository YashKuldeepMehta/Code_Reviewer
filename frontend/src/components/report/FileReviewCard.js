"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import ScoreBadge from "./ScoreBadge";
import IssueCard from "./IssueCard";

export default function FileReviewCard({ file, index }) {
  const hasCritical = file.issues?.some(
    (i) => i.severity === "critical" || i.severity === "high"
  );

  const isUnreviewed =
    file.status === "removed" || file.summary?.startsWith("Review failed");

  const [expanded, setExpanded] = useState(hasCritical);

  return (
    <div
      id={`file-${index}`}
      className={`rounded-2xl border overflow-hidden scroll-mt-8 ${
        isUnreviewed
          ? "border-slate-800/50 bg-slate-900/30 opacity-70"
          : "border-slate-800 bg-slate-900"
      }`}
    >
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 hover:bg-slate-800/30 transition"
      >
        <div className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-mono text-sm text-white">{file.filename}</span>
            <span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 text-xs text-slate-400 capitalize">
              {file.status}
            </span>
          </div>
          {file.summary && (
            <p className="mt-1.5 line-clamp-1 text-sm text-slate-500">{file.summary}</p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {!isUnreviewed && <ScoreBadge score={file.score} />}
          <ChevronDown
            size={16}
            className={`text-slate-500 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {expanded && !isUnreviewed && (
        <div className="space-y-5 border-t border-slate-800 p-5">
          {(file.strengths?.length > 0 || file.suggestions?.length > 0) && (
            <div className="grid gap-4 sm:grid-cols-2">
              {file.strengths?.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-500/80">
                    Strengths
                  </p>
                  <ul className="space-y-1.5">
                    {file.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-slate-400 leading-relaxed">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {file.suggestions?.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-500/80">
                    Suggestions
                  </p>
                  <ul className="space-y-1.5">
                    {file.suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-slate-400 leading-relaxed">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {file.issues?.length > 0 ? (
            <div className="space-y-3">
              {file.issues.map((issue, i) => (
                <IssueCard key={i} issue={issue} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">No issues found in this file.</p>
          )}
        </div>
      )}
    </div>
  );
}