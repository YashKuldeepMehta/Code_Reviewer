import api from "@/lib/axios";

export const getReports = async () => {
  const response = await api.get("/reports");
  return response.data;
};

export const getReportById = async (reportId) => {
  const response = await api.get(`/reports/${reportId}`);
  return response.data;
};