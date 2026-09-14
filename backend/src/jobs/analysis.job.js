const { Worker } = require("bullmq");

const connection = require("../config/redis");

const Repository = require("../models/Repository");
const User = require("../models/User");

const {
  getPullRequestById,
  updateAnalysisStatus,
  markAnalyzed,
} = require("../services/pullRequest.service");

const { runAnalysis } = require("../services/pythonAnalysis.service");
const { saveReport } = require("../services/report.service");

new Worker(
  "analysis-queue",

  async (job) => {
    const { pullRequestId } = job.data;

    console.log("\n==============================");
    console.log("Starting Analysis Job");
    console.log("PR:", pullRequestId);

    try {
      const pullRequest = await getPullRequestById(pullRequestId);

      if (!pullRequest) {
        throw new Error("Pull Request not found");
      }

      await updateAnalysisStatus(pullRequestId, "processing");

      const repository = await Repository.findById(
        pullRequest.repositoryId
      );

      if (!repository) {
        throw new Error("Repository not found");
      }

      const user = await User.findById(repository.userId);

      if (!user) {
        throw new Error("User not found");
      }

      const payload = {
        user_id: user._id.toString(),
        repository_id: repository._id.toString(),
        pull_request_id: pullRequest._id.toString(),
        owner: repository.owner,
        repo_name: repository.name,
        github_access_token: user.accessToken,
        pr_number: pullRequest.githubPrNumber,
        head_sha: pullRequest.headSha,
        top_k: 5,
      };

      console.log("Sending analysis request to Python service...");

      const reportData = await runAnalysis(payload);

      console.log("\n========== REPORT RECEIVED ==========");
      console.log(
        "Files:",
        reportData.totalFiles,
        "Issues:",
        reportData.totalIssues,
        "Score:",
        reportData.overallScore
      );

      await saveReport(pullRequestId, reportData);
      await markAnalyzed(pullRequestId);

      console.log("\nAnalysis Completed");
    } catch (error) {
      console.log("\nAnalysis Failed");
      console.log(error.response?.data || error.message || error);

      await updateAnalysisStatus(pullRequestId, "failed");

      throw error; 
    }
  },

  {
    connection,
  }
);