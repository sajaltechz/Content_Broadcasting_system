const jwt = require("jsonwebtoken");
const env = require("../config/env");
const { User } = require("../models");
const { failure } = require("../utils/response");

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      return failure(res, "Unauthorized", 401);
    }

    const decoded = jwt.verify(token, env.jwt.secret);
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return failure(res, "User not found", 401);
    }

    req.user = user;
    return next();
  } catch (error) {
    return failure(res, "Invalid or expired token", 401);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return failure(res, "Forbidden", 403);
  }
  return next();
};

module.exports = { auth, authorize };
