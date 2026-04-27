const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const env = require("../config/env");
const { User } = require("../models");
const { success, failure } = require("../utils/response");

const signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return failure(res, "Validation error", 422, errors.array());
    }

    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return failure(res, "Email already registered", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role });
    return success(
      res,
      { id: user.id, name: user.name, email: user.email, role: user.role },
      "User registered",
      201
    );
  } catch (error) {
    return failure(res, error.message);
  }
};

const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return failure(res, "Validation error", 422, errors.array());
    }
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return failure(res, "Invalid credentials", 401);
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return failure(res, "Invalid credentials", 401);
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, env.jwt.secret, {
      expiresIn: env.jwt.expiresIn,
    });

    return success(res, {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return failure(res, error.message);
  }
};

module.exports = { signup, login };
