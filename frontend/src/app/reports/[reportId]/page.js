"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

import ProtectedRoute from "@/components/common/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";

import ReportSidebar from "@/components/report/ReportSidebar";
import FileReviewCard from "@/components/report/FileReviewCard";

import { useReports } from "@/hooks/useReports";

export default function ReportDetailPage() {
  const { reportId } = useParams();
  const { currentReport, reportLoading, fetchReportById, clearCurrentReport } = useReports();

  useEffect(() => {
    fetchReportById(reportId);
    return () => clearCurrentReport();
  }, [reportId]);

  if (reportLoading || !currentReport) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex bg-slate-950 text-white">
          <Sidebar />
          <main className="flex-1 p-8">
            <p className="text-slate-500">Loading report...</p>
          </main>
        </div>
      </ProtectedRoute>
    );
  }

  const report = currentReport;
  const pr = report.pullRequestId;
  const repo = report.repositoryId;

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex bg-slate-950 text-white">
        <Sidebar />

        <main className="flex-1 p-8">
          <div className="mb-8">
            <p className="text-sm text-slate-500">{repo?.fullName}</p>

            <div className="mt-1 flex flex-wrap items-start justify-between gap-4">
              <h1 className="text-2xl font-bold">
                {pr?.title}{" "}
                <span className="font-normal text-slate-500">#{pr?.githubPrNumber}</span>
              </h1>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-400">
              <span>by {pr?.author}</span>
              <span>·</span>
              <span>
                {pr?.baseBranch} ← {pr?.headBranch}
              </span>
              {pr?.githubPrUrl && (
                <>
                  <span>·</span>
                  
                   <a href={pr.githubPrUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    View on GitHub
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            <div className="min-w-0 flex-1 space-y-6">
              {report.overallSummary && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Summary
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {report.overallSummary}
                  </p>
                </div>
              )}

              <div>
                <h2 className="mb-3 text-lg font-semibold">Files</h2>
                <div className="space-y-3">
                  {report.files.map((file, i) => (
                    <FileReviewCard key={i} file={file} index={i} />
                  ))}
                </div>
              </div>
            </div>

            <ReportSidebar report={report} />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}