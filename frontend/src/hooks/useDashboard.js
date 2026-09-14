import {
  useDashboardStore,
} from "@/store/dashboardStore";

export const useDashboard =
  () => {
    return useDashboardStore();
  };