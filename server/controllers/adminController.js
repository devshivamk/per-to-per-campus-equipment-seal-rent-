const User = require('../models/User');
const Product = require('../models/Product');
const RentalBooking = require('../models/RentalBooking');
const Order = require('../models/Order');
const Report = require('../models/Report');
const { paginate, paginationMeta } = require('../utils/pagination');

// @desc    Get platform statistics
// @route   GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [
      totalUsers, verifiedUsers,
      totalProducts, approvedProducts, pendingProducts,
      totalBookings, activeBookings, completedBookings,
      totalOrders, completedOrders,
      openReports,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', isVerified: true }),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, moderationStatus: 'approved' }),
      Product.countDocuments({ isActive: true, moderationStatus: 'pending' }),
      RentalBooking.countDocuments(),
      RentalBooking.countDocuments({ status: { $in: ['APPROVED', 'ACTIVE'] } }),
      RentalBooking.countDocuments({ status: 'RETURNED' }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'COMPLETED' }),
      Report.countDocuments({ status: 'open' }),
    ]);

    // Monthly activity for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyBookings = await RentalBooking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 }, revenue: { $sum: '$rentalAmount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthlyOrders = await Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        users: { total: totalUsers, verified: verifiedUsers },
        products: { total: totalProducts, approved: approvedProducts, pending: pendingProducts },
        rentals: { total: totalBookings, active: activeBookings, completed: completedBookings },
        orders: { total: totalOrders, completed: completedOrders },
        reports: { open: openReports },
        charts: { monthlyBookings, monthlyOrders },
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    const { search, role, isSuspended, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    if (role) filter.role = role;
    if (isSuspended !== undefined) filter.isSuspended = isSuspended === 'true';

    const total = await User.countDocuments(filter);
    const query = User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
    const users = await paginate(query, page, limit);

    res.json({ success: true, users, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user status (suspend/verify)
// @route   PATCH /api/admin/users/:id/status
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { isSuspended, isVerified } = req.body;
    const updates = {};
    if (isSuspended !== undefined) updates.isSuspended = isSuspended;
    if (isVerified !== undefined) updates.isVerified = isVerified;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all products
// @route   GET /api/admin/products
exports.getProducts = async (req, res, next) => {
  try {
    const { moderationStatus, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (moderationStatus) filter.moderationStatus = moderationStatus;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const total = await Product.countDocuments(filter);
    const query = Product.find(filter)
      .populate('owner', 'name email college')
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    const products = await paginate(query, page, limit);

    res.json({ success: true, products, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Moderate a product
// @route   PATCH /api/admin/products/:id/moderation
exports.moderateProduct = async (req, res, next) => {
  try {
    const { moderationStatus, reason } = req.body;
    if (!['approved', 'rejected', 'flagged', 'pending'].includes(moderationStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid moderation status' });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { moderationStatus, ...(reason && { moderationNote: reason }) },
      { new: true }
    ).populate('owner', 'name email');

    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Notify owner
    const { createNotification } = require('../utils/notificationHelper');
    await createNotification(
      product.owner._id,
      `Listing ${moderationStatus.charAt(0).toUpperCase() + moderationStatus.slice(1)}`,
      `Your listing "${product.title}" has been ${moderationStatus}.${reason ? ` Reason: ${reason}` : ''}`,
      'ADMIN',
      product._id.toString(),
      'Product'
    );

    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all bookings
// @route   GET /api/admin/bookings
exports.getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const total = await RentalBooking.countDocuments(filter);
    const query = RentalBooking.find(filter)
      .populate('product', 'title campus')
      .populate('renter', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });
    const bookings = await paginate(query, page, limit);

    res.json({ success: true, bookings, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all orders
// @route   GET /api/admin/orders
exports.getOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const total = await Order.countDocuments(filter);
    const query = Order.find(filter)
      .populate('product', 'title campus')
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .sort({ createdAt: -1 });
    const orders = await paginate(query, page, limit);

    res.json({ success: true, orders, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all reports
// @route   GET /api/admin/reports
exports.getReports = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const total = await Report.countDocuments(filter);
    const query = Report.find(filter)
      .populate('reporter', 'name email')
      .populate('reportedProduct', 'title')
      .populate('reportedUser', 'name email')
      .sort({ createdAt: -1 });
    const reports = await paginate(query, page, limit);

    res.json({ success: true, reports, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a report (admin)
// @route   PATCH /api/admin/reports/:id
exports.updateReport = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, adminNote, resolvedBy: req.user._id },
      { new: true }
    ).populate('reporter', 'name email');

    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
};
