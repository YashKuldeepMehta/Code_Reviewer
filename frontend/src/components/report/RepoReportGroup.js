"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import ReportRow from "./ReportRow";

export default function RepoReportGroup({ group }) {
  const [expanded, setExpanded] = useState(true);
  const { repository, reports } = group;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden">
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 hover:bg-slate-900 transition"
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white">{repository.fullName}</span>
          <span className="text-sm text-slate-500">
            ({reports.length} report{reports.length !== 1 ? "s" : ""})
          </span>
        </div>

        <ChevronDown
          size={18}
          className={`text-slate-400 transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded && (
        <div className="space-y-2 px-5 pb-5">
          {reports.map((report) => (
            <ReportRow key={report._id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
}