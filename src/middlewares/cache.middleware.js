const env = require("../config/env");
const { getRedisClient, isRedisReady } = require("../config/redis");

const buildLiveCacheKey = (teacherId, subject) => `live:${teacherId}:${subject || "all"}`;

const serveLiveContentCache = async (req, res, next) => {
  try {
    if (!isRedisReady()) {
      await getRedisClient();
    }

    if (!isRedisReady()) {
      return next();
    }

    const key = buildLiveCacheKey(req.params.teacherId, req.query.subject);
    const client = await getRedisClient();
    const cached = await client.get(key);
    if (!cached) {
      return next();
    }

    return res.status(200).json(JSON.parse(cached));
  } catch (_error) {
    return next();
  }
};

const cacheLiveContentPayload = async (teacherId, subject, payload) => {
  try {
    if (!isRedisReady()) {
      await getRedisClient();
    }
    if (!isRedisReady()) {
      return;
    }

    const key = buildLiveCacheKey(teacherId, subject);
    const client = await getRedisClient();
    await client.setEx(key, env.redis.liveCacheTtlSeconds, JSON.stringify(payload));
  } catch (_error) {
    // no-op: cache failures should not affect API behavior
  }
};

module.exports = { serveLiveContentCache, cacheLiveContentPayload };
