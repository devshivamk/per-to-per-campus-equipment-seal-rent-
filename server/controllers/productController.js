const Product = require('../models/Product');
const { paginate, paginationMeta } = require('../utils/pagination');

// @desc    Get all products with search, filter, sort, pagination
// @route   GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const {
      q, category, listingType, minPrice, maxPrice, condition, campus,
      page = 1, limit = 12, sortBy = 'newest',
    } = req.query;

    const filter = { isActive: true, moderationStatus: 'approved' };

    if (q) {
      filter.$text = { $search: q };
    }
    if (category) filter.category = category;
    if (listingType && listingType !== 'ALL') filter.listingType = { $in: [listingType, 'BOTH'] };
    if (condition) filter.condition = condition;
    if (campus) filter.campus = { $regex: campus, $options: 'i' };

    if (minPrice || maxPrice) {
      const priceField = listingType === 'SALE' ? 'salePrice' : 'rentalPricePerDay';
      filter[priceField] = {};
      if (minPrice) filter[priceField].$gte = Number(minPrice);
      if (maxPrice) filter[priceField].$lte = Number(maxPrice);
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      priceAsc: { rentalPricePerDay: 1, salePrice: 1 },
      priceDesc: { rentalPricePerDay: -1, salePrice: -1 },
      rating: { averageRating: -1 },
    };

    const total = await Product.countDocuments(filter);
    const query = Product.find(filter)
      .populate('owner', 'name college profileImage averageRating')
      .populate('category', 'name icon')
      .sort(sortOptions[sortBy] || { createdAt: -1 });

    const products = await paginate(query, page, limit);

    res.json({
      success: true,
      products,
      pagination: paginationMeta(total, page, limit),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('owner', 'name college branch profileImage createdAt')
      .populate('category', 'name icon description');

    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// @desc    Create product listing
// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const {
      title, description, category, condition, listingType,
      rentalPricePerDay, rentalPricePerHour, salePrice, securityDeposit,
      rentalInventory, saleInventory, campus,
    } = req.body;

    // Validate listing type requirements
    if ((listingType === 'RENT' || listingType === 'BOTH') && !rentalPricePerDay) {
      return res.status(400).json({ success: false, message: 'Rental price per day is required for rental listings' });
    }
    if ((listingType === 'SALE' || listingType === 'BOTH') && !salePrice) {
      return res.status(400).json({ success: false, message: 'Sale price is required for sale listings' });
    }

    // Process uploaded images
    const images = req.files ? req.files.map(f => ({ url: f.path, publicId: f.filename })) : [];

    const product = await Product.create({
      owner: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category,
      images,
      condition,
      listingType,
      rentalPricePerDay: rentalPricePerDay ? Number(rentalPricePerDay) : undefined,
      rentalPricePerHour: rentalPricePerHour ? Number(rentalPricePerHour) : undefined,
      salePrice: salePrice ? Number(salePrice) : undefined,
      securityDeposit: securityDeposit ? Number(securityDeposit) : 0,
      rentalInventory: rentalInventory ? Number(rentalInventory) : 1,
      saleInventory: saleInventory ? Number(saleInventory) : 0,
      campus: campus.trim(),
      moderationStatus: 'approved',
    });

    await product.populate('category', 'name icon');
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// @desc    Update product
// @route   PATCH /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Only owner or admin
    if (product.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this listing' });
    }

    const allowedUpdates = [
      'title', 'description', 'category', 'condition', 'listingType',
      'rentalPricePerDay', 'rentalPricePerHour', 'salePrice', 'securityDeposit',
      'rentalInventory', 'saleInventory', 'campus', 'isActive',
    ];
    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Handle images: preserve selected existing images + add new uploads
    let finalImages = product.images || [];
    if (req.body.existingImages !== undefined) {
      try {
        finalImages = typeof req.body.existingImages === 'string'
          ? JSON.parse(req.body.existingImages)
          : req.body.existingImages;
      } catch (e) {
        finalImages = product.images || [];
      }
    }

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(f => ({ url: f.path, publicId: f.filename }));
      finalImages = [...finalImages, ...newImages];
    }
    updates.images = finalImages;

    // Keep active listing approved
    updates.moderationStatus = 'approved';

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('category', 'name icon');

    res.json({ success: true, product: updated });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete (deactivate) product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (product.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
    }

    product.isActive = false;
    await product.save();
    res.json({ success: true, message: 'Listing removed successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user's products
// @route   GET /api/products/mine
exports.getMyProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const filter = { owner: req.user._id };
    const total = await Product.countDocuments(filter);
    const query = Product.find(filter).populate('category', 'name icon').sort({ createdAt: -1 });
    const products = await paginate(query, page, limit);
    res.json({ success: true, products, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};
