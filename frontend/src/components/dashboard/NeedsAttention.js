"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

const SEVERITY_COLOR = {
  critical: "text-red-400 bg-red-500/10",
  high: "text-orange-400 bg-orange-500/10",
};

export default function NeedsAttention({ items = [] }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <AlertTriangle className="text-red-400" />
        <h2 className="text-xl font-semibold">Needs Attention</h2>
      </div>

      {items.length === 0 ? (
        <p className="text-slate-400">No critical or high severity issues found.</p>
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => (
            <Link
              key={i}
              href={`/reports/${item.reportId}`}
              className="block p-3 rounded-xl bg-slate-800 hover:bg-slate-800/70 transition"
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-md capitalize ${SEVERITY_COLOR[item.severity]}`}
                >
                  {item.severity}
                </span>
                <span className="text-xs text-slate-500 truncate">{item.repoName}</span>
              </div>
              <p className="text-sm font-medium truncate">{item.title}</p>
              <p className="text-xs text-slate-500 truncate font-mono">{item.filename}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}