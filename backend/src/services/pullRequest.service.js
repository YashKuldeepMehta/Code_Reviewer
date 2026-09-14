const PullRequest =
  require(
    "../models/PullRequest"
  );

const createOrUpdatePullRequest =
  async (
    repository,
    webhookPayload
  ) => {

    const pr =
      webhookPayload.pull_request;

    const status =
      pr.merged
        ? "merged"
        : pr.state;

    const pullRequest =
      await PullRequest.findOneAndUpdate(
        {
          githubPrId:
            pr.id,
        },
        {
          repositoryId:
            repository._id,

          githubPrId:
            pr.id,

          userId : 
          repository.userId,

          githubPrNumber:
            pr.number,

          githubPrUrl:
            pr.html_url,

          title:
            pr.title,

          author:
            pr.user.login,

          status,

          baseBranch:
            pr.base.ref,

          headBranch:
            pr.head.ref,

          headSha:
            pr.head.sha,

          filesChanged:
            pr.changed_files,

          additions:
            pr.additions,

          deletions:
            pr.deletions,

          analysisStatus:
            "pending",
          
          analyzed : false,
        },
        {
          upsert: true,
          new: true,
        }
      );

    return pullRequest;
  };


  const updatePullRequestStatusFromWebhook =
    async (webhookPayload) => {

      const pr =
        webhookPayload.pull_request;

      const status =
        pr.merged
          ? "merged"
          : pr.state;

      return PullRequest.findOneAndUpdate(
        {
          githubPrId: pr.id,
        },
        {
          status,
        },
        {
          new: true,
        }
      );
    };


const getPullRequestByGithubId =
  async (
    githubPrId
  ) => {

    return PullRequest.findOne({
      githubPrId,
    });
  };

const getPullRequestById =
  async (id) => {

    return PullRequest.findById(
      id
    );
  };


const updateAnalysisStatus =
  async (
    pullRequestId,
    status
  ) => {

    return PullRequest.findByIdAndUpdate(
      pullRequestId,
      {
        analysisStatus:
          status,
      },
      {
        new: true,
      }
    );
  };

const markAnalyzed =
  async (
    pullRequestId
  ) => {

    return PullRequest.findByIdAndUpdate(
      pullRequestId,
      {
        analyzed: true,

        analysisStatus:
          "completed",
      },
      {
        new: true,
      }
    );
  };

module.exports = {
  createOrUpdatePullRequest,
  updatePullRequestStatusFromWebhook,
  getPullRequestByGithubId,
  getPullRequestById,
  updateAnalysisStatus,
  markAnalyzed,
};