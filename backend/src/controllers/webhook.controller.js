const Repository = require("../models/Repository");

const {
  createOrUpdatePullRequest,
  updatePullRequestStatusFromWebhook,
} = require("../services/pullRequest.service");

const repositoryService = require("../services/repository.service");

const analysisQueue = require("../queues/analysis.queue");

const handleGithubWebhook = async (req, res) => {
  try {
    const event = req.headers["x-github-event"];

    if (!["pull_request", "push"].includes(event)) {
      console.log(`Ignoring unsupported webhook event: ${event}`);
      return res.sendStatus(200);
    }

    const payload = req.body;

    const repoPayload = payload.repository;
    if (!repoPayload) {
      console.log("Webhook payload missing repository");
      return res.status(400).send("Bad Request");
    }

    const owner = repoPayload.owner.login;
    const repo = repoPayload.name;
    const githubRepoId = repoPayload.id;

    const repository = await Repository.findOne({
      githubRepoId,
      connected: true,
    });

    if (!repository) {
      console.log(
        `Repository not connected (githubRepoId=${githubRepoId}, ${owner}/${repo})`
      );
      return res.sendStatus(200);
    }

    if (event === "push") {
      const ref = payload.ref;
      const expectedRef = `refs/heads/${repository.defaultBranch || "main"}`;

      if (ref !== expectedRef) {
        console.log(
          `Skipping push to non-default branch: ${ref} (expected ${expectedRef})`
        );
        return res.sendStatus(200);
      }

      const User = require("../models/User");
      const user = await User.findById(repository.userId);
      if (!user || !user.accessToken) {
        console.log(
          `Cannot trigger incremental sync: user ${repository.userId} has no stored token`
        );
        return res.sendStatus(200);
      }

      await repositoryService.syncRepositoryOnPush(
        repository,
        payload,
        user.accessToken
      );

      console.log(
        `Push event handled for ${owner}/${repo} (${ref})`
      );
      return res.sendStatus(200);
    }

    if (event === "pull_request") {
      const action = payload.action;

      if (action === "closed") {
        const updated = await updatePullRequestStatusFromWebhook(payload);
        console.log(
          `PR status updated to '${updated?.status}' for githubPrId ${payload.pull_request?.id}`
        );
        return res.sendStatus(200);
      }

      if (!["opened", "reopened", "synchronize"].includes(action)) {
        console.log(
          `Ignoring pull_request action: ${action}`
        );
        return res.sendStatus(200);
      }

      const savedPR = await createOrUpdatePullRequest(repository, payload);

      console.log("\nPR Saved:");
      console.log(savedPR._id);

      const existingJob = await analysisQueue.getJob(savedPR._id.toString());
      if (existingJob) await existingJob.remove();

      await analysisQueue.add(
        "analyze-pr",
        {
          pullRequestId: savedPR._id.toString(),
        },
        {
          jobId: `${savedPR._id.toString()}-${Date.now()}`,
          attempts: 3,
          removeOnComplete: 100,
          removeOnFail: 50,
        }
      );

      console.log("Analysis Job Queued");
      return res.sendStatus(200);
    }

    return res.sendStatus(200);
  } catch (error) {
    console.log("Webhook Error:");
    console.log(error);
    return res.sendStatus(500);
  }
};

module.exports = {
  handleGithubWebhook,
};