"use client";

import { useEffect } from "react";

import ProtectedRoute from "@/components/common/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";

import RepoReportGroup from "@/components/report/RepoReportGroup";

import { useReports } from "@/hooks/useReports";

export default function ReportsPage() {
  const { groupedReports, loading, fetchReports } = useReports();

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex bg-slate-950 text-white">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-bold">Reports</h1>
            <p className="text-slate-400 mt-2">
              AI code review reports across your connected repositories
            </p>
          </div>

          {loading && <p className="text-slate-500">Loading reports...</p>}

          {!loading && groupedReports.length === 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center">
              <p className="text-slate-400">
                No reports yet. Connect a repository and open a pull request to get started.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {groupedReports.map((group) => (
              <RepoReportGroup key={group.repository._id} group={group} />
            ))}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}