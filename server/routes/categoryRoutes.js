const express = require('express');
const router = express.Router();
const {
  getCategories, createCategory, updateCategory, deleteCategory
} = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.get('/', getCategories);
router.post('/', protect, roleGuard('admin'), createCategory);
router.patch('/:id', protect, roleGuard('admin'), updateCategory);
router.delete('/:id', protect, roleGuard('admin'), deleteCategory);

module.exports = router;
