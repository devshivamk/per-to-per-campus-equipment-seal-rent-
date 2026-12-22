const Wishlist = require('../models/Wishlist');

// @desc    Get wishlist
// @route   GET /api/wishlist
exports.getWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id })
      .populate({
        path: 'products',
        match: { isActive: true },
        populate: [{ path: 'category', select: 'name' }, { path: 'owner', select: 'name college' }],
      });

    res.json({ success: true, products: wishlist ? wishlist.products : [] });
  } catch (err) {
    next(err);
  }
};

// @desc    Add to wishlist
// @route   POST /api/wishlist/:productId
exports.addToWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { products: req.params.productId } },
      { upsert: true, new: true }
    );
    res.json({ success: true, message: 'Added to wishlist' });
  } catch (err) {
    next(err);
  }
};

// @desc    Remove from wishlist
// @route   DELETE /api/wishlist/:productId
exports.removeFromWishlist = async (req, res, next) => {
  try {
    await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: req.params.productId } }
    );
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (err) {
    next(err);
  }
};
