const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getUserById } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/profile', protect, getProfile);
router.patch('/profile', protect, updateProfile);
router.get('/:id', protect, getUserById);

module.exports = router;
