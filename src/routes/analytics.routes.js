const express = require("express");
const { auth, authorize } = require("../middlewares/auth.middleware");
const {
  subjectAnalytics,
  contentUsageAnalytics,
} = require("../controllers/analytics.controller");

const router = express.Router();

router.get("/subjects", auth, authorize("principal"), subjectAnalytics);
router.get("/content-usage", auth, authorize("principal"), contentUsageAnalytics);

module.exports = router;
