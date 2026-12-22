const express = require('express');
const router = express.Router();
const {
  checkAvailability, createRental, getMyRentals, getOwnerRentals,
  approveRental, rejectRental, pickupRental, returnRental, cancelRental
} = require('../controllers/rentalController');
const { protect } = require('../middleware/auth');

router.get('/availability', checkAvailability);
router.post('/', protect, createRental);
router.get('/mine', protect, getMyRentals);
router.get('/owner', protect, getOwnerRentals);
router.patch('/:id/approve', protect, approveRental);
router.patch('/:id/reject', protect, rejectRental);
router.patch('/:id/pickup', protect, pickupRental);
router.patch('/:id/return', protect, returnRental);
router.patch('/:id/cancel', protect, cancelRental);

module.exports = router;
