import { create } from "zustand";

import { getDashboardStats } from "@/services/dashboardService";

export const useDashboardStore = create((set) => ({
  stats: {
    repositories: 0,
    totalReports: 0,
    averageScore: 0,
    criticalIssuesCount: 0,
    recentReports: [],
    needsAttention: [],
  },

  loading: false,

  fetchDashboardStats: async () => {
    try {
      set({ loading: true });

      const stats = await getDashboardStats();

      set({
        stats,
        loading: false,
      });
    } catch (error) {
      console.log(error);

      set({ loading: false });
    }
  },
}));