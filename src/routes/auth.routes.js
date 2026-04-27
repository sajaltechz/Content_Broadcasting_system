const express = require("express");
const { body } = require("express-validator");
const { login, signup } = require("../controllers/auth.controller");

const router = express.Router();

router.post(
  "/signup",
  [
    body("name").trim().notEmpty(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("role").isIn(["principal", "teacher"]),
  ],
  signup
);

router.post("/login", [body("email").isEmail(), body("password").notEmpty()], login);

module.exports = router;
