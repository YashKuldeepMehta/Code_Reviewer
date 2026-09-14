const axios = require("axios");

const PYTHON_SERVICE_URL =
  process.env.PYTHON_SERVICE_URL || "http://localhost:8000";

const NODE_BACKEND_URL =
  process.env.NODE_BACKEND_URL || "http://localhost:5000";

const triggerIndexing = async ({
  repositoryId,
  owner,
  repositoryName,
  defaultBranch,
  githubAccessToken,
}) => {
  const payload = {
    repository_id: repositoryId,
    owner,
    repository_name: repositoryName,
    default_branch: defaultBranch || "main",
    github_access_token: githubAccessToken,
    callback_url: `${NODE_BACKEND_URL}/api/repo/index-callback`,
  };

  const response = await axios.post(
    `${PYTHON_SERVICE_URL}/index-repository`,
    payload,
    { timeout: 15000 }
  );

  return response.data;
};


const triggerIncrementalSync = async ({
  repositoryId,
  owner,
  repositoryName,
  defaultBranch,
  githubAccessToken,
  fromCommit,
  toCommit,
}) => {
  const payload = {
    repository_id: repositoryId,
    owner,
    repository_name: repositoryName,
    default_branch: defaultBranch || "main",
    github_access_token: githubAccessToken,
    callback_url: `${NODE_BACKEND_URL}/api/repo/index-callback`,
    from_commit: fromCommit,
    to_commit: toCommit,
    incremental: true,
  };

  const response = await axios.post(
    `${PYTHON_SERVICE_URL}/index-repository`,
    payload,
    { timeout: 15000 }
  );

  return response.data;
};

module.exports = {
  triggerIndexing,
  triggerIncrementalSync,
};