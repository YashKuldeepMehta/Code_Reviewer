const app = require("./app");
const connectDB = require("./src/config/db");

const port = process.env.PORT || 5000;
const start = async () => {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server — DB connection error:", error);
    process.exit(1);
  }
};

start();