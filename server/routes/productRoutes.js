const express = require('express');
const router = express.Router();
const {
  getProducts, getProductById, createProduct, updateProduct, deleteProduct, getMyProducts
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// IMPORTANT: /mine must come before /:id
router.get('/mine', protect, getMyProducts);
router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', protect, upload.array('images', 5), createProduct);
router.patch('/:id', protect, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;
