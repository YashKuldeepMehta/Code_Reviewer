const repositoryService = require("../services/repository.service");
const { getUserRepositories } = require("../services/github.service");
const { IndexCallback } = require("../services/repositoryCallback.service");


const getGithubRepositories = async (req, res) => {
  try {
    const repositories = await getUserRepositories(req.user.accessToken);

    const formattedRepositories = repositories.map((repo) => ({
      githubRepoId: repo.id,
      owner: repo.owner.login,
      name: repo.name,
      fullName: repo.full_name,
      defaultBranch: repo.default_branch,
      private: repo.private,
      language: repo.language,
      stars: repo.stargazers_count,
    }));

    res.status(200).json({
      repositories: formattedRepositories,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to fetch repositories",
    });
  }
};


const getConnectedRepositories = async (req, res) => {
  try {
    const repositories = await repositoryService.getConnectedRepositories(
      req.user._id
    );

    res.status(200).json({
      repositories,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Failed to fetch connected repositories",
    });
  }
};


const connectRepository = async (req, res) => {
  try {
    const repository = await repositoryService.connectRepository(
      req.user,
      req.body
    );

    res.status(201).json({
      message: "Repository connected successfully",
      repository,
    });
  } catch (error) {
    console.log("Connect Error:");
    console.log(error);
    console.log(error.response?.data);

    res.status(500).json({
      message: error.message,
    });
  }
};


const disconnectRepository = async (req, res) => {
  try {
    const repository = await repositoryService.disconnectRepository(
      req.user,
      req.params.id
    );

    if (!repository) {
      return res.status(404).json({
        message: "Repository not found",
      });
    }

    res.status(200).json({
      message: "Repository disconnected successfully",
    });
  } catch (error) {
    console.log("Disconnect Error:");
    console.log(error);
    console.log(error.response?.data);

    res.status(500).json({
      message: error.message,
    });
  }
};


const handleIndexCallback = async (req, res) => {
  try {
    const providedSecret = req.headers["x-internal-secret"];

    if (
      !process.env.INTERNAL_SERVICE_SECRET ||
      providedSecret !== process.env.INTERNAL_SERVICE_SECRET
    ) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { repository_id } = req.body;

    if (!repository_id) {
      return res.status(400).json({ message: "repository_id is required" });
    }

    await IndexCallback(req.body);

    return res.sendStatus(200);
  } catch (error) {
    console.log("Index Callback Error:");
    console.log(error);

    return res.sendStatus(500);
  }
};

module.exports = {
  getGithubRepositories,
  getConnectedRepositories,
  connectRepository,
  disconnectRepository,
  handleIndexCallback,
};