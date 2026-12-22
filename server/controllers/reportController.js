const Report = require('../models/Report');
const { paginate, paginationMeta } = require('../utils/pagination');

// @desc    Create a report
// @route   POST /api/reports
exports.createReport = async (req, res, next) => {
  try {
    const { reportedProduct, reportedUser, reason, description } = req.body;
    if (!reason || !description) {
      return res.status(400).json({ success: false, message: 'Reason and description are required' });
    }
    if (!reportedProduct && !reportedUser) {
      return res.status(400).json({ success: false, message: 'Must report a product or a user' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedProduct,
      reportedUser,
      reason,
      description,
    });

    res.status(201).json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reporter's own reports
// @route   GET /api/reports/mine
exports.getMyReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ reporter: req.user._id })
      .populate('reportedProduct', 'title')
      .populate('reportedUser', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (err) {
    next(err);
  }
};
