const express = require("express");
const { body } = require("express-validator");
const { approveContent, rejectContent } = require("../controllers/approval.controller");
const { auth, authorize } = require("../middlewares/auth.middleware");

const router = express.Router();

router.patch("/:id/approve", auth, authorize("principal"), approveContent);
router.patch(
  "/:id/reject",
  auth,
  authorize("principal"),
  [body("reason").trim().notEmpty().withMessage("Rejection reason is required")],
  rejectContent
);

module.exports = router;
