const Repository = require("../models/Repository");
const Report = require("../models/Report");

const HIGH_SEVERITY = ["critical", "high"];

const getDashboardStats = async (userId) => {
  const [repositoriesCount, rawReports] = await Promise.all([
    Repository.countDocuments({
      userId,
      connected: true,
    }),

    Report.find({ userId })
      .populate("repositoryId", "name fullName connected")
      .populate("pullRequestId", "title githubPrNumber status")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
  ]);

  const reports = rawReports.filter((r) => r.repositoryId?.connected);
  const totalReports = reports.length;
  const averageScore = totalReports
    ? Math.round(
        reports.reduce((sum, r) => sum + (r.overallScore || 0), 0) / totalReports
      )
    : 0;

  const openReports = reports.filter((r) => r.pullRequestId?.status === "open");
  let criticalIssuesCount = 0;
  const attentionItems = [];

  for (const report of openReports) {
    for (const file of report.files || []) {
      for (const issue of file.issues || []) {
        if (HIGH_SEVERITY.includes(issue.severity)) {
          criticalIssuesCount += 1;
          attentionItems.push({
            reportId: report._id,
            repoName: report.repositoryId?.fullName,
            prTitle: report.pullRequestId?.title,
            filename: file.filename,
            severity: issue.severity,
            title: issue.title,
            createdAt: report.createdAt,
          });
        }
      }
    }
  }

  attentionItems.sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === "critical" ? -1 : 1
  );

  const recentReports = reports.slice(0, 5).map((r) => ({
    _id: r._id,
    repoName: r.repositoryId?.fullName,
    prTitle: r.pullRequestId?.title,
    prNumber: r.pullRequestId?.githubPrNumber,
    overallScore: r.overallScore,
    totalIssues: r.totalIssues,
    createdAt: r.createdAt,
  }));

  return {
    repositories: repositoriesCount,
    totalReports,
    averageScore,
    criticalIssuesCount,
    recentReports,
    needsAttention: attentionItems.slice(0, 5),
  };
};

module.exports = {
  getDashboardStats,
};