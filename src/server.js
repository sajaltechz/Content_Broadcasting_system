const app = require("./app");
const env = require("./config/env");
const { sequelize } = require("./models");
const { getRedisClient } = require("./config/redis");

const bootstrap = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await getRedisClient();
    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
};

bootstrap();
