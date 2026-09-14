const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    severity: {
      type: String,
      enum: [
        "critical",
        "high",
        "medium",
        "low",
      ],
      required: true,
    },

    category: {
      type: String,
      enum: [
        "Security",
        "Performance",
        "Correctness",
        "Maintainability",
        "Readability",
        "Best Practices",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    suggestion: {
      type: String,
    },

    suggestedCode: {
      type: String,
    },

    startLine: Number,

    endLine: Number,
  },
  {
    _id: false,
  }
);

const fileReviewSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "added",
        "modified",
        "removed",
        "renamed",
      ],
      default: "modified",
    },

    score: {
      type: Number,
      default: 0,
    },

    summary: String,

    strengths: [String],

    suggestions: [String],

    issues: [issueSchema],
  },
  {
    _id: false,
  }
);

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    repositoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },

    pullRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PullRequest",
      required: true,
      unique: true,
    },

    overallScore: {
      type: Number,
      default: 0,
    },

    overallSummary: {
      type: String,
    },

    overallRecommendations: [
      String,
    ],

    totalFiles: {
      type: Number,
      default: 0,
    },

    totalIssues: {
      type: Number,
      default: 0,
    },

    files: [
      fileReviewSchema,
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Report",
  reportSchema
);