const { validationResult } = require("express-validator");
const { Content } = require("../models");
const { success, failure } = require("../utils/response");

const approveContent = async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return failure(res, "Invalid content id", 422);
  }

  const item = await Content.findByPk(id);
  if (!item) {
    return failure(res, "Content not found", 404);
  }

  item.status = "approved";
  item.rejectionReason = null;
  item.approvedBy = req.user.id;
  item.approvedAt = new Date();
  await item.save();
  return success(res, item, "Content approved");
};

const rejectContent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return failure(res, "Validation error", 422, errors.array());
  }

  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return failure(res, "Invalid content id", 422);
  }

  const item = await Content.findByPk(id);
  if (!item) {
    return failure(res, "Content not found", 404);
  }

  item.status = "rejected";
  item.rejectionReason = req.body.reason.trim();
  item.approvedBy = req.user.id;
  item.approvedAt = new Date();
  await item.save();
  return success(res, item, "Content rejected");
};

module.exports = { approveContent, rejectContent };
