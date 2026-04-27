const multer = require("multer");
const path = require("path");
const multerS3 = require("multer-s3");
const { S3Client } = require("@aws-sdk/client-s3");
const env = require("../config/env");

const allowedMime = ["image/jpeg", "image/png", "image/gif"];
const maxSize = 10 * 1024 * 1024;

const localStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, "uploads/"),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${file.fieldname}${ext}`);
  },
});

const canUseS3 =
  env.storage.driver === "s3" &&
  env.storage.s3Bucket &&
  env.storage.awsRegion &&
  env.storage.accessKeyId &&
  env.storage.secretAccessKey;

const s3Client = canUseS3
  ? new S3Client({
      region: env.storage.awsRegion,
      credentials: {
        accessKeyId: env.storage.accessKeyId,
        secretAccessKey: env.storage.secretAccessKey,
      },
    })
  : null;

const fileFilter = (_req, file, cb) => {
  if (!allowedMime.includes(file.mimetype)) {
    return cb(new Error("Only JPG, PNG, and GIF files are allowed"));
  }
  return cb(null, true);
};

const s3Storage =
  canUseS3 && s3Client
    ? multerS3({
        s3: s3Client,
        bucket: env.storage.s3Bucket,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: (_req, file, cb) => {
          const ext = path.extname(file.originalname);
          cb(null, `content/${Date.now()}-${file.fieldname}${ext}`);
        },
      })
    : null;

const upload = multer({
  storage: s3Storage || localStorage,
  fileFilter,
  limits: { fileSize: maxSize },
});

module.exports = upload;
