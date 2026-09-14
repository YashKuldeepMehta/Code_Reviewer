require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const passport = require("passport");

const app = express();

require("./src/config/passport");

const authRoutes = require("./src/routes/auth.routes");
const repoRoutes = require("./src/routes/repository.routes")
const webhookRoutes = require("./src/routes/webhook.routes")
const dashboardRoutes = require("./src/routes/dashboard.routes")
const reportRoutes  = require("./src/routes/report.routes")


app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(passport.initialize());

app.get("/", (req, res) => {
  res.send("Backend service running");
});

app.use("/api/auth", authRoutes);
app.use("/api/repo", repoRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/dashboard", dashboardRoutes)
app.use("/api/reports", reportRoutes)

module.exports = app;