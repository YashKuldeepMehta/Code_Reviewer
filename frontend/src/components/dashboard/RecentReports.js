"use client";

import Link from "next/link";
import { FileText } from "lucide-react";

const scoreColor = (score) => {
  if (score >= 80) return "text-emerald-400";
  if (score >= 50) return "text-amber-400";
  return "text-red-400";
};

export default function RecentReports({ reports = [] }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <FileText className="text-indigo-400" />
        <h2 className="text-xl font-semibold">Recent Reports</h2>
      </div>

      {reports.length === 0 ? (
        <p className="text-slate-400">No reports generated yet.</p>
      ) : (
        <div className="space-y-2">
          {reports.map((report) => (
            <Link
              key={report._id}
              href={`/reports/${report._id}`}
              className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-800 hover:bg-slate-800/70 transition"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{report.prTitle || "Untitled PR"}</p>
                <p className="text-xs text-slate-400 truncate">
                  {report.repoName} {report.prNumber ? `· #${report.prNumber}` : ""}
                </p>
              </div>
              <span className={`shrink-0 font-bold ${scoreColor(report.overallScore)}`}>
                {report.overallScore}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}