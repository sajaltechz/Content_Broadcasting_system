const { createClient } = require("redis");
const env = require("./env");

let redisClient = null;
let ready = false;

const getRedisClient = async () => {
  if (redisClient) {
    return redisClient;
  }

  redisClient = createClient({ url: env.redis.url });
  redisClient.on("error", () => {
    ready = false;
  });
  redisClient.on("ready", () => {
    ready = true;
  });

  try {
    await redisClient.connect();
  } catch (_error) {
    ready = false;
  }

  return redisClient;
};

const isRedisReady = () => ready;

module.exports = { getRedisClient, isRedisReady };
