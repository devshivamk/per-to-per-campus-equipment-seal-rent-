const express = require('express');
const router = express.Router();
const {
  getStats, getUsers, updateUserStatus, getProducts, moderateProduct,
  getBookings, getOrders, getReports, updateReport
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

const adminOnly = [protect, roleGuard('admin')];

router.get('/stats', ...adminOnly, getStats);
router.get('/users', ...adminOnly, getUsers);
router.patch('/users/:id/status', ...adminOnly, updateUserStatus);
router.get('/products', ...adminOnly, getProducts);
router.patch('/products/:id/moderation', ...adminOnly, moderateProduct);
router.get('/bookings', ...adminOnly, getBookings);
router.get('/orders', ...adminOnly, getOrders);
router.get('/reports', ...adminOnly, getReports);
router.patch('/reports/:id', ...adminOnly, updateReport);

module.exports = router;
