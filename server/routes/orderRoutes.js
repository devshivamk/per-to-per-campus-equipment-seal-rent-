const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getSellerOrders, getOrderById, updateOrderStatus, confirmHandover
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createOrder);
router.get('/mine', protect, getMyOrders);
router.get('/seller', protect, getSellerOrders);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, updateOrderStatus);
router.patch('/:id/confirm-handover', protect, confirmHandover);

module.exports = router;
