const Report = require("../models/Report");
const mongoose = require("mongoose")

const saveReport = async (pullRequestId, reportData) => {
  return Report.findOneAndUpdate(
    { pullRequestId },
    {
      userId: reportData.userId,
      repositoryId: reportData.repositoryId,
      pullRequestId: reportData.pullRequestId,
      overallScore: reportData.overallScore,
      overallSummary: reportData.overallSummary,
      overallRecommendations: reportData.overallRecommendations,
      totalFiles: reportData.totalFiles,
      totalIssues: reportData.totalIssues,
      files: reportData.files,
    },
    {
      upsert: true,
      new: true,
    }
  );
};

const getReportsGroupedByRepo = async (userId) => {
  const reports = await Report.find({ userId })
    .populate("repositoryId", "owner name fullName")
    .populate("pullRequestId", "title githubPrNumber githubPrUrl author status baseBranch headBranch")
    .sort({ createdAt: -1 })
    .lean();

  const grouped = new Map();

  for (const report of reports) {
    const repo = report.repositoryId;
    if (!repo) continue; 

    const key = repo._id.toString();

    if (!grouped.has(key)) {
      grouped.set(key, {
        repository: {
          _id: repo._id,
          owner: repo.owner,
          name: repo.name,
          fullName: repo.fullName,
        },
        reports: [],
      });
    }

    grouped.get(key).reports.push(report);
  }

  return Array.from(grouped.values());
};


const getReportById = async (userId, reportId) => {
  if (!mongoose.Types.ObjectId.isValid(reportId)) {
    return null;
  }

  return Report.findOne({ _id: reportId, userId })
    .populate("repositoryId", "owner name fullName defaultBranch")
    .populate("pullRequestId", "title githubPrNumber githubPrUrl author status baseBranch headBranch headSha additions deletions")
    .lean();
};

module.exports = {
  saveReport,
  getReportsGroupedByRepo,
  getReportById,
};