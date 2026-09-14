const mongoose = require("mongoose");

const repositorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    githubRepoId: {
      type: Number,
      required: true,
    },

    owner: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    fullName: {
      type: String,
      required: true,
    },

    defaultBranch: {
      type: String,
    },

    webhookId: {
      type: Number,
    },

    connected: {
      type: Boolean,
      default: true,
    },

    indexed: {
      type: Boolean,
      default: false,
    },

    indexStatus: {
      type: String,
      enum: ["pending", "indexing", "indexed", "failed"],
      default: "pending",
    },

    lastIndexedAt: Date,

    defaultBranchSha: String,

    indexedCommits: {
      main: String,
    },

    totalIndexedFiles: {
      type: Number,
      default: 0,
    },

    totalChunks: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

repositorySchema.index(
  {
    userId: 1,
    githubRepoId: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model("Repository", repositorySchema);