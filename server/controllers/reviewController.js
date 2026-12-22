const Review = require('../models/Review');
const RentalBooking = require('../models/RentalBooking');
const Order = require('../models/Order');
const { paginate, paginationMeta } = require('../utils/pagination');

// @desc    Create review
// @route   POST /api/reviews
exports.createReview = async (req, res, next) => {
  try {
    const { productId, rating, comment, bookingId, orderId } = req.body;

    if (!productId || !rating) {
      return res.status(400).json({ success: false, message: 'Product ID and rating are required' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    // Check eligibility: must have a RETURNED booking or COMPLETED order for this product
    const hasReturnedBooking = bookingId
      ? await RentalBooking.findOne({ _id: bookingId, renter: req.user._id, product: productId, status: 'RETURNED' })
      : await RentalBooking.findOne({ renter: req.user._id, product: productId, status: 'RETURNED' });

    const hasCompletedOrder = orderId
      ? await Order.findOne({ _id: orderId, buyer: req.user._id, product: productId, status: 'COMPLETED' })
      : await Order.findOne({ buyer: req.user._id, product: productId, status: 'COMPLETED' });

    if (!hasReturnedBooking && !hasCompletedOrder) {
      return res.status(403).json({
        success: false,
        message: 'You can only review products you have rented or purchased',
      });
    }

    // Check for duplicate review
    const existingReview = await Review.findOne({ reviewer: req.user._id, product: productId });
    if (existingReview) {
      return res.status(409).json({ success: false, message: 'You have already reviewed this product' });
    }

    const review = await Review.create({
      reviewer: req.user._id,
      product: productId,
      booking: bookingId || hasReturnedBooking?._id,
      order: orderId || hasCompletedOrder?._id,
      rating: Number(rating),
      comment: comment?.trim(),
    });

    await review.populate('reviewer', 'name profileImage');

    res.status(201).json({ success: true, review });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
exports.getProductReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const filter = { product: req.params.productId };

    const total = await Review.countDocuments(filter);
    const query = Review.find(filter)
      .populate('reviewer', 'name profileImage college')
      .sort({ createdAt: -1 });
    const reviews = await paginate(query, page, limit);

    res.json({ success: true, reviews, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};
