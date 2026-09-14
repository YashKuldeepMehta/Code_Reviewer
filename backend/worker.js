require("dotenv").config();

const connectDB = require("./src/config/db");

const start = async () => {
  try {
    await connectDB();
    console.log("Worker DB connected");

    require("./src/jobs/analysis.job");

    console.log("Analysis worker started — listening for jobs...");
  } catch (error) {
    console.error("Failed to start worker — DB connection error:", error);
    process.exit(1);
  }
};

start();