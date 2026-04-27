const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const publicContentLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again shortly.",
  },
});

module.exports = { publicContentLimiter };
