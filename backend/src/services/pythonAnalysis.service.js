const axios = require("axios");

const PYTHON_SERVICE_URL =
  process.env.PYTHON_SERVICE_URL ||
  "http://127.0.0.1:8000";

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 400;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const triggerAnalysis = async (payload) => {
  const response = await axios.post(
    `${PYTHON_SERVICE_URL}/analyze`,
    payload,
    { timeout: 15000 }
  );

  return response.data.job_id;
};

const pollAnalysisResult = async (jobId) => {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    const response = await axios.get(
      `${PYTHON_SERVICE_URL}/analyze/${jobId}`,
      { timeout: 10000 }
    );

    const { status, result, error } = response.data;

    if (status === "finished") {
      return result;
    }

    if (status === "failed") {
      throw new Error(
        `Python analysis job failed: ${error || "unknown error"}`
      );
    }

    await sleep(POLL_INTERVAL_MS);
  }

  throw new Error(
    `Timed out waiting for Python analysis job ${jobId} to finish`
  );
};

const runAnalysis = async (payload) => {
  const jobId = await triggerAnalysis(payload);
  console.log("Python analysis job queued:", jobId);

  const result = await pollAnalysisResult(jobId);
  return result;
};

module.exports = {
  runAnalysis,
};