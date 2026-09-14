const { Queue } =
  require("bullmq");

const connection =
  require(
    "../config/redis"
  );

const analysisQueue =
  new Queue(
    "analysis-queue",
    {
      connection,
    }
  );

module.exports =
  analysisQueue;