const IORedis =
  require("ioredis");

const connection =
  new IORedis(
    process.env.REDIS_URL,
    {
      maxRetriesPerRequest:
        null,
    }
  );

connection.on(
  "connect",
  () => {
    console.log(
      "Redis Connected"
    );
  }
);

connection.on(
  "error",
  (error) => {
    console.log(
      "Redis Error:",
      error
    );
  }
);

module.exports =
  connection;