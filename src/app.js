const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const authRoutes = require("./routes/auth.routes");
const contentRoutes = require("./routes/content.routes");
const approvalRoutes = require("./routes/approval.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const { failure } = require("./utils/response");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/health", (_req, res) => res.json({ success: true, message: "Server is healthy" }));

app.use("/api/auth", authRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/approval", approvalRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use((err, _req, res, _next) => {
  if (err.message?.includes("File too large")) {
    return failure(res, "File too large. Max size is 10MB", 422);
  }
  if (err.message?.includes("Only JPG, PNG, and GIF")) {
    return failure(res, err.message, 422);
  }
  return failure(res, err.message || "Unhandled error", 500);
});

app.use((_req, res) => failure(res, "Route not found", 404));

module.exports = app;
