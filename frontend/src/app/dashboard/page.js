"use client";

import { useEffect } from "react";

import ProtectedRoute from "@/components/common/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import StatsCards from "@/components/dashboard/StatsCard";
import RecentRepositories from "@/components/dashboard/RecentRepositories";
import RecentReports from "@/components/dashboard/RecentReports";
import NeedsAttention from "@/components/dashboard/NeedsAttention";

import { useRepositories } from "@/hooks/useRepositories";
import { useDashboard } from "@/hooks/useDashboard";

export default function Dashboard() {
  const { connectedRepositories, fetchRepositories } = useRepositories();
  const { stats, fetchDashboardStats } = useDashboard();

  useEffect(() => {
    fetchRepositories();
    fetchDashboardStats();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex bg-slate-950 text-white">
        <Sidebar />

        <main className="flex-1 p-8">
          <DashboardHeader />
          <StatsCards stats={stats} />

          <div className="grid lg:grid-cols-2 gap-8">
            <RecentReports reports={stats.recentReports} />
            <NeedsAttention items={stats.needsAttention} />
          </div>

          <div className="mt-8">
            <RecentRepositories repositories={connectedRepositories} />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}