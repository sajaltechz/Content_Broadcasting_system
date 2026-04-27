const { Op, fn, col, literal } = require("sequelize");
const { BroadcastEvent } = require("../models");

const getRangeWhere = (from, to) => {
  const where = {};
  if (from || to) {
    where.viewedAt = {};
    if (from) {
      where.viewedAt[Op.gte] = new Date(from);
    }
    if (to) {
      where.viewedAt[Op.lte] = new Date(to);
    }
  }
  return where;
};

const getSubjectUsage = async ({ from, to }) => {
  const rows = await BroadcastEvent.findAll({
    attributes: ["subject", [fn("COUNT", col("id")), "views"]],
    where: getRangeWhere(from, to),
    group: ["subject"],
    order: [[literal("views"), "DESC"]],
    raw: true,
  });

  return rows.map((row) => ({ subject: row.subject, views: Number(row.views) }));
};

const getContentUsage = async ({ from, to, teacherId, subject, page, limit }) => {
  const offset = (page - 1) * limit;
  const where = getRangeWhere(from, to);
  if (teacherId) {
    where.teacherId = teacherId;
  }
  if (subject) {
    where.subject = subject;
  }

  const { rows, count } = await BroadcastEvent.findAndCountAll({
    where,
    include: [{ association: "content", attributes: ["id", "title", "subject"] }],
    order: [["viewedAt", "DESC"]],
    offset,
    limit,
  });

  return {
    data: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit) || 1,
    },
  };
};

module.exports = { getSubjectUsage, getContentUsage };
