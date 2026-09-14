const mongoose =
  require("mongoose");

const pullRequestSchema =
  new mongoose.Schema(
    {
      repositoryId: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Repository",

        required: true,
      },

      userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
          },

      githubPrId: {
        type: Number,
        required: true,
        unique: true,
      },

      githubPrNumber: {
        type: Number,
        required: true,
      },

      githubPrUrl: {
        type: String,
      },

      title: {
        type: String,
        required: true,
      },

      author: {
        type: String,
        required: true,
      },

      status: {
        type: String,

        enum: [
          "open",
          "closed",
          "merged",
        ],

        default: "open",
      },

      baseBranch: String,

      headBranch: String,

      headSha: String,

      filesChanged: {
        type: Number,
        default: 0,
      },

      additions: {
        type: Number,
        default: 0,
      },

      deletions: {
        type: Number,
        default: 0,
      },

      analyzed: {
        type: Boolean,
        default: false,
      },

      analysisStatus: {
        type: String,

        enum: [
          "pending",
          "processing",
          "completed",
          "failed",
        ],

        default: "pending",
      },
    },
    {
      timestamps: true,
    }
  );



module.exports =
  mongoose.model(
    "PullRequest",
    pullRequestSchema
  );