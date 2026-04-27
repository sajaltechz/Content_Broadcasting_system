const { Op } = require("sequelize");
const { validationResult } = require("express-validator");
const { Content, ContentSchedule, ContentSlot, User, BroadcastEvent } = require("../models");
const { success, failure } = require("../utils/response");
const { getCurrentLiveContentForTeacher } = require("../services/scheduling.service");
const { cacheLiveContentPayload } = require("../middlewares/cache.middleware");

const uploadContent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return failure(res, "Validation error", 422, errors.array());
    }

    if (!req.file) {
      return failure(res, "File is required", 422);
    }

    const { title, description, subject, startTime, endTime, rotationDuration } = req.body;
    const normalizedSubject = subject.trim().toLowerCase();

    const start = startTime ? new Date(startTime) : null;
    const end = endTime ? new Date(endTime) : null;
    if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return failure(res, "startTime and endTime are required and must be valid ISO datetimes", 422);
    }

    if (start >= end) {
      return failure(res, "endTime must be greater than startTime", 422);
    }

    const slot = await ContentSlot.findOrCreate({
      where: { subject: normalizedSubject },
      defaults: { subject: normalizedSubject },
    });

    const content = await Content.create({
      title: title.trim(),
      description: description || null,
      subject: normalizedSubject,
      filePath: (req.file.location || req.file.path || "").replaceAll("\\", "/"),
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      uploadedBy: req.user.id,
      status: "pending",
      startTime: start,
      endTime: end,
    });

    const existingLast = await ContentSchedule.findOne({
      where: { slotId: slot[0].id },
      order: [["rotationOrder", "DESC"]],
    });

    await ContentSchedule.create({
      contentId: content.id,
      slotId: slot[0].id,
      rotationOrder: existingLast ? existingLast.rotationOrder + 1 : 1,
      duration: Number(rotationDuration) > 0 ? Number(rotationDuration) : 5,
    });

    return success(res, content, "Content uploaded and waiting approval", 201);
  } catch (error) {
    return failure(res, error.message);
  }
};

const myContents = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const where = { uploadedBy: req.user.id };
  if (req.query.subject) {
    where.subject = String(req.query.subject).trim().toLowerCase();
  }
  if (req.query.status) {
    where.status = String(req.query.status).trim().toLowerCase();
  }

  const { rows, count } = await Content.findAndCountAll({
    where,
    include: [{ model: ContentSchedule, as: "schedule" }],
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return success(res, {
    data: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit) || 1,
    },
  });
};

const listAllContents = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const where = {};
  if (req.query.subject) {
    where.subject = String(req.query.subject).trim().toLowerCase();
  }
  if (req.query.status) {
    where.status = String(req.query.status).trim().toLowerCase();
  }
  if (req.query.teacherId) {
    const teacherId = Number(req.query.teacherId);
    if (Number.isNaN(teacherId)) {
      return failure(res, "teacherId must be a valid number", 422);
    }
    where.uploadedBy = teacherId;
  }

  const { rows, count } = await Content.findAndCountAll({
    where,
    include: [
      { model: ContentSchedule, as: "schedule" },
      { model: User, as: "uploader", attributes: ["id", "name", "email"] },
    ],
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return success(res, {
    data: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit) || 1,
    },
  });
};

const listPendingContents = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const where = { status: { [Op.in]: ["uploaded", "pending"] } };
  if (req.query.subject) {
    where.subject = String(req.query.subject).trim().toLowerCase();
  }
  if (req.query.teacherId) {
    const teacherId = Number(req.query.teacherId);
    if (Number.isNaN(teacherId)) {
      return failure(res, "teacherId must be a valid number", 422);
    }
    where.uploadedBy = teacherId;
  }

  const { rows, count } = await Content.findAndCountAll({
    where,
    include: [
      { model: ContentSchedule, as: "schedule" },
      { model: User, as: "uploader", attributes: ["id", "name", "email"] },
    ],
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return success(res, {
    data: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit) || 1,
    },
  });
};

const getLiveContentByTeacher = async (req, res) => {
  const teacherId = Number(req.params.teacherId);
  const subject = req.query.subject ? String(req.query.subject).trim().toLowerCase() : undefined;

  if (Number.isNaN(teacherId)) {
    return success(res, null, "No content available");
  }

  const active = await getCurrentLiveContentForTeacher({ teacherId, subject });
  if (!active) {
    const payload = { success: true, message: "No content available", data: null };
    await cacheLiveContentPayload(teacherId, subject, payload);
    return res.status(200).json(payload);
  }

  await BroadcastEvent.create({
    teacherId,
    contentId: active.id,
    subject: active.subject,
  });

  const payload = { success: true, message: "Live content fetched", data: active };
  await cacheLiveContentPayload(teacherId, subject, payload);
  return res.status(200).json(payload);
};

module.exports = {
  uploadContent,
  myContents,
  listAllContents,
  listPendingContents,
  getLiveContentByTeacher,
};
