const express = require("express");
const { body } = require("express-validator");
const {
  uploadContent,
  myContents,
  listAllContents,
  listPendingContents,
  getLiveContentByTeacher,
} = require("../controllers/content.controller");
const { auth, authorize } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");
const { publicContentLimiter } = require("../middlewares/rate-limit.middleware");
const { serveLiveContentCache } = require("../middlewares/cache.middleware");

const router = express.Router();

router.get("/live/:teacherId", publicContentLimiter, serveLiveContentCache, getLiveContentByTeacher);

router.post(
  "/",
  auth,
  authorize("teacher"),
  upload.single("file"),
  [body("title").trim().notEmpty(), body("subject").trim().notEmpty()],
  uploadContent
);

router.get("/my", auth, authorize("teacher"), myContents);
router.get("/", auth, authorize("principal"), listAllContents);
router.get("/pending", auth, authorize("principal"), listPendingContents);

module.exports = router;
