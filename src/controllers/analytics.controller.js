const { success, failure } = require("../utils/response");
const { getSubjectUsage, getContentUsage } = require("../services/analytics.service");

const subjectAnalytics = async (req, res) => {
  try {
    const { from, to } = req.query;
    const usage = await getSubjectUsage({ from, to });
    const mostActiveSubject = usage.length ? usage[0] : null;

    return success(res, {
      mostActiveSubject,
      subjects: usage,
    });
  } catch (error) {
    return failure(res, error.message);
  }
};

const contentUsageAnalytics = async (req, res) => {
  try {
    const { from, to, subject } = req.query;
    const teacherId = req.query.teacherId ? Number(req.query.teacherId) : undefined;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);

    if (teacherId && Number.isNaN(teacherId)) {
      return failure(res, "teacherId must be a valid number", 422);
    }

    const result = await getContentUsage({
      from,
      to,
      teacherId,
      subject: subject ? String(subject).trim().toLowerCase() : undefined,
      page,
      limit,
    });
    return success(res, result);
  } catch (error) {
    return failure(res, error.message);
  }
};

module.exports = { subjectAnalytics, contentUsageAnalytics };
