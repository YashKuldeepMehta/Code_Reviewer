const Repository = require("../models/Repository");

const IndexCallback = async (callbackData) => {
  const {
    repository_id,
    success,
    files_processed,
    total_files,
    chunks_indexed,
    failed_files,
    error,
    indexed_commit,
    branch,
  } = callbackData;

  let indexStatus;
  if (!success) {
    indexStatus = "failed";
  } else if (total_files > 0 && files_processed === 0) {
    indexStatus = "failed";
  } else {
    indexStatus = "indexed";
  }

  const updatePayload = {
    indexStatus,
    indexed: indexStatus === "indexed",
    lastIndexedAt: new Date(),
    totalIndexedFiles: files_processed || 0,
    totalChunks: chunks_indexed || 0,
  };

  if (success && indexed_commit && branch) {
    updatePayload.indexedCommits = {
      main: indexed_commit,
    };
  }

  const repository = await Repository.findByIdAndUpdate(
    repository_id,
    updatePayload,
    { new: true }
  );

  if (!repository) {
    console.log(
      `Indexing callback received for unknown repository_id: ${repository_id}`
    );
  } else {
    console.log(
      `Repository ${repository_id} indexStatus -> '${indexStatus}'` + (error ? ` (error: ${error})` : "") + (failed_files?.length ? ` (${failed_files.length} file(s) failed individually)` : "") +  (indexed_commit ? ` (indexed up to commit ${indexed_commit})` : ""));
  }

  return repository;
};

module.exports = {
  IndexCallback,
};