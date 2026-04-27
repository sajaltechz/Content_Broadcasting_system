const { Op } = require("sequelize");
const { Content, ContentSchedule, ContentSlot, User } = require("../models");

const getCurrentLiveContentForTeacher = async ({ teacherId, subject }) => {
  const now = new Date();
  const where = {
    uploadedBy: teacherId,
    status: "approved",
    startTime: { [Op.lte]: now },
    endTime: { [Op.gte]: now },
  };

  if (subject) {
    where.subject = subject;
  }

  const contentItems = await Content.findAll({
    where,
    include: [
      {
        model: ContentSchedule,
        as: "schedule",
        include: [{ model: ContentSlot, as: "slot" }],
      },
      { model: User, as: "uploader", attributes: ["id", "name", "email"] },
    ],
    order: [
      [{ model: ContentSchedule, as: "schedule" }, "rotationOrder", "ASC"],
      ["id", "ASC"],
    ],
  });

  const validItems = contentItems.filter((item) => item.schedule && item.schedule.duration > 0);
  if (!validItems.length) {
    return null;
  }

  const totalDuration = validItems.reduce((acc, item) => acc + item.schedule.duration, 0);
  const minutesSinceEpoch = Math.floor(now.getTime() / 60000);
  const cursor = minutesSinceEpoch % totalDuration;

  let cumulative = 0;
  const active = validItems.find((item) => {
    cumulative += item.schedule.duration;
    return cursor < cumulative;
  });

  return active || validItems[0];
};

module.exports = { getCurrentLiveContentForTeacher };
