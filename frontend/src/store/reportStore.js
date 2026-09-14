import { create } from "zustand";

import {
  getReports,
  getReportById,
} from "@/services/reportService";

export const useReportStore = create((set, get) => ({
  groupedReports: [],
  currentReport: null,
  loading: false,
  reportLoading: false,

  fetchReports: async () => {
    try {
      set({ loading: true });

      const data = await getReports();

      set({
        groupedReports: data.repositories,
        loading: false,
      });
    } catch (error) {
      console.error(error);
      set({ loading: false });
    }
  },

  fetchReportById: async (reportId) => {
    try {
      set({ reportLoading: true, currentReport: null });

      const data = await getReportById(reportId);

      set({
        currentReport: data.report,
        reportLoading: false,
      });
    } catch (error) {
      console.error(error);
      set({ reportLoading: false });
    }
  },

  clearCurrentReport: () => {
    set({ currentReport: null });
  },
}));