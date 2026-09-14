const Repository = require("../models/Repository");

const {
  createWebhook,
  deleteWebhook,
} = require("./webhook.service");

const { triggerIndexing, triggerIncrementalSync } = require("./pythonIndexing.service");

const INDEXING_STALE_THRESHOLD_MS = 25 * 60 * 1000;

const getConnectedRepositories = async (userId) => {
  return Repository.find({
    userId,
    connected: true,
  })
    .sort({ createdAt: -1 })
    .lean();
};

const connectRepository = async (user, repoData) => {
  const existingRepo = await Repository.findOne({
    userId: user._id,
    githubRepoId: repoData.githubRepoId,
  });

  if (existingRepo && existingRepo.connected) {
    throw new Error("Repository already connected");
  }

  const webhook = await createWebhook(
    user.accessToken,
    repoData.owner,
    repoData.name
  );

  let repository;

  if (existingRepo) {
    existingRepo.owner = repoData.owner;
    existingRepo.name = repoData.name;
    existingRepo.fullName = repoData.fullName;
    existingRepo.defaultBranch = repoData.defaultBranch;
    existingRepo.webhookId = webhook.id;
    existingRepo.connected = true;
    existingRepo.indexStatus = "pending";
    existingRepo.indexedCommits = {};

    await existingRepo.save();
    repository = existingRepo;
  } else {
    repository = await Repository.create({
      userId: user._id,
      githubRepoId: repoData.githubRepoId,
      owner: repoData.owner,
      name: repoData.name,
      fullName: repoData.fullName,
      defaultBranch: repoData.defaultBranch,
      webhookId: webhook.id,
      connected: true,
      indexStatus: "pending",
      indexedCommits: {},
    });
  }

  await Indexing(repository, user.accessToken);
  return repository;
};

const Indexing = async (repository, githubAccessToken) => {
  try {
    const indexJob = await triggerIndexing({
      repositoryId: repository._id.toString(),
      owner: repository.owner,
      repositoryName: repository.name,
      defaultBranch: repository.defaultBranch,
      githubAccessToken,
    });

    console.log("Indexing job queued:", indexJob.job_id);
  } catch (error) {
    console.log(
      "Failed to trigger indexing (repo still connected):",
      error.response?.data || error.message
    );
    repository.indexStatus = "failed";
    await repository.save();
  }
};


const syncRepositoryOnPush = async (repository, pushData, githubAccessToken) => {
  const { before, after, ref } = pushData;

  const expectedRef = `refs/heads/${repository.defaultBranch || "main"}`;
  if (ref !== expectedRef) {
    console.log(`Skipping push to non-default branch: ${ref}`);
    return;
  }


  if (!repository.indexedCommits?.main) {
    console.log("No prior commit tracked; triggering full index");
    await Indexing(repository, githubAccessToken);
    return;
  }

  let fromCommit;
  
  if (before === "0000000000000000000000000000000000000000" || !before) {
    fromCommit = repository.indexedCommits.main;
    console.log("Using indexedCommits.main as fromCommit:", fromCommit);
  } else {
    fromCommit = before;
    console.log("Using before from webhook as fromCommit:", fromCommit);
  }
  
  const toCommit = after;

  if (fromCommit === toCommit) {
    console.log("Push commit already indexed, skipping");
    return;
  }

  try {
    const syncJob = await triggerIncrementalSync({
      repositoryId: repository._id.toString(),
      owner: repository.owner,
      repositoryName: repository.name,
      defaultBranch: repository.defaultBranch,
      githubAccessToken,
      fromCommit,
      toCommit,
    });

    console.log("Incremental sync job queued:", syncJob.job_id);
  } catch (error) {
    console.log(
      "Failed to trigger incremental sync:",
      error.response?.data || error.message
    );
  }
};

const disconnectRepository = async (user, repositoryId) => {
  const repository = await Repository.findOne({
    _id: repositoryId,
    userId: user._id,
  });

  if (!repository) {
    throw new Error("Repository not found");
  }

  if (repository.webhookId) {
    try {
      await deleteWebhook(
        user.accessToken,
        repository.owner,
        repository.name,
        repository.webhookId
      );
    } catch (error) {
      console.log(
        "Webhook deletion failed:",
        error.response?.data || error.message
      );
    }
  }

  repository.connected = false;
  repository.webhookId = null;
  await repository.save();

  return true;
};

module.exports = {
  getConnectedRepositories,
  connectRepository,
  disconnectRepository,
  syncRepositoryOnPush,
};