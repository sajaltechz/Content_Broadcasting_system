const dotenv = require("dotenv");

dotenv.config();

module.exports = {
  port: Number(process.env.PORT || 4000),
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || "content_broadcasting",
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    dialect: "postgres",
    logging: false,
  },
  jwt: {
    secret: process.env.JWT_SECRET || "dev-secret",
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  },
  redis: {
    url: process.env.REDIS_URL || "redis://127.0.0.1:6379",
    liveCacheTtlSeconds: Number(process.env.LIVE_CACHE_TTL_SECONDS || 60),
  },
  rateLimit: {
    windowMs: Number(process.env.PUBLIC_RATE_LIMIT_WINDOW_MS || 60000),
    max: Number(process.env.PUBLIC_RATE_LIMIT_MAX || 60),
  },
  storage: {
    driver: process.env.STORAGE_DRIVER || "local",
    awsRegion: process.env.AWS_REGION || "",
    s3Bucket: process.env.AWS_S3_BUCKET || "",
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
};
