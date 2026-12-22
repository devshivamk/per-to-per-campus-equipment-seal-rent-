const RentalBooking = require('../models/RentalBooking');
const Product = require('../models/Product');
const { calculateRental, calculateLateFee } = require('../utils/priceCalculator');
const { createNotification } = require('../utils/notificationHelper');
const { paginate, paginationMeta } = require('../utils/pagination');
const { sendEmailAsync } = require('../utils/sendEmail');
const {
  rentalRequestedRenterEmail,
  rentalRequestedOwnerEmail,
  rentalStatusEmail,
} = require('../utils/emailTemplates');

// Helper: Count booked quantity for a product in date range
const getBookedQuantity = async (productId, startDate, endDate, excludeId = null) => {
  const filter = {
    product: productId,
    status: { $in: ['APPROVED', 'ACTIVE'] },
    startDate: { $lt: new Date(endDate) },
    endDate: { $gt: new Date(startDate) },
  };
  if (excludeId) filter._id = { $ne: excludeId };

  const bookings = await RentalBooking.find(filter);
  return bookings.reduce((sum, b) => sum + (b.quantity || 1), 0);
};

// @desc    Check rental availability
// @route   GET /api/rentals/availability
exports.checkAvailability = async (req, res, next) => {
  try {
    const { productId, startDate, endDate, quantity = 1 } = req.query;
    if (!productId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'productId, startDate, and endDate are required' });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const bookedQty = await getBookedQuantity(productId, startDate, endDate);
    const availableQuantity = product.rentalInventory - bookedQty;
    const available = availableQuantity >= Number(quantity);

    res.json({ success: true, available, availableQuantity, requestedQuantity: Number(quantity) });
  } catch (err) {
    next(err);
  }
};

// @desc    Create rental booking
// @route   POST /api/rentals
exports.createRental = async (req, res, next) => {
  try {
    const { productId, startDate, endDate, quantity = 1 } = req.body;

    if (!productId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'productId, startDate, and endDate are required' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(startDate) < today) {
      return res.status(400).json({ success: false, message: 'Start date cannot be in the past' });
    }
    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    const product = await Product.findById(productId).populate('owner', 'name email');
    if (!product || !product.isActive || product.moderationStatus !== 'approved') {
      return res.status(404).json({ success: false, message: 'Product not found or not available' });
    }
    if (!['RENT', 'BOTH'].includes(product.listingType)) {
      return res.status(400).json({ success: false, message: 'This product is not available for rent' });
    }

    const ownerId = product.owner?._id || product.owner;

    // Prevent owner from booking their own item
    if (ownerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot book your own listing' });
    }

    // Check availability
    const bookedQty = await getBookedQuantity(productId, startDate, endDate);
    const availableQty = product.rentalInventory - bookedQty;
    if (availableQty < Number(quantity)) {
      return res.status(409).json({ success: false, message: `Only ${availableQty} unit(s) available for those dates` });
    }

    // Server-side price calculation
    const { durationDays, rentalAmount } = calculateRental(product.rentalPricePerDay, startDate, endDate, Number(quantity));
    const depositAmount = (product.securityDeposit || 0) * Number(quantity);
    const totalAmount = rentalAmount + depositAmount;

    const booking = await RentalBooking.create({
      product: productId,
      owner: ownerId,
      renter: req.user._id,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      durationDays,
      rentalAmount,
      depositAmount,
      totalAmount,
      quantity: Number(quantity),
      status: 'PENDING',
    });

    // Notify owner
    await createNotification(
      ownerId,
      'New Rental Request',
      `${req.user.name} has requested to rent "${product.title}" from ${new Date(startDate).toDateString()} to ${new Date(endDate).toDateString()}`,
      'BOOKING',
      booking._id.toString(),
      'RentalBooking'
    );

    // Email renter (customer) confirmation & owner notification
    sendEmailAsync({
      to: req.user.email,
      ...rentalRequestedRenterEmail({
        renterName: req.user.name,
        productTitle: product.title,
        startDate,
        endDate,
        durationDays,
        rentalAmount,
        depositAmount,
        totalAmount,
        quantity,
        campus: product.campus,
      }),
    });

    if (product.owner?.email) {
      sendEmailAsync({
        to: product.owner.email,
        ...rentalRequestedOwnerEmail({
          ownerName: product.owner.name,
          renterName: req.user.name,
          renterEmail: req.user.email,
          productTitle: product.title,
          startDate,
          endDate,
          totalAmount,
          quantity,
        }),
      });
    }

    await booking.populate([
      { path: 'product', select: 'title images campus rentalPricePerDay' },
      { path: 'renter', select: 'name email' },
    ]);

    res.status(201).json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user's rentals (as renter)
// @route   GET /api/rentals/mine
exports.getMyRentals = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { renter: req.user._id };
    if (status) filter.status = status;

    const total = await RentalBooking.countDocuments(filter);
    const query = RentalBooking.find(filter)
      .populate('product', 'title images campus rentalPricePerDay')
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });
    const bookings = await paginate(query, page, limit);

    res.json({ success: true, bookings, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Get owner's incoming rental requests
// @route   GET /api/rentals/owner
exports.getOwnerRentals = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { owner: req.user._id };
    if (status) filter.status = status;

    const total = await RentalBooking.countDocuments(filter);
    const query = RentalBooking.find(filter)
      .populate('product', 'title images campus rentalPricePerDay')
      .populate('renter', 'name email phone college')
      .sort({ createdAt: -1 });
    const bookings = await paginate(query, page, limit);

    res.json({ success: true, bookings, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve rental request (owner)
// @route   PATCH /api/rentals/:id/approve
exports.approveRental = async (req, res, next) => {
  try {
    const booking = await RentalBooking.findById(req.params.id)
      .populate('product')
      .populate('renter', 'name email');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (booking.status !== 'PENDING') {
      return res.status(400).json({ success: false, message: 'Booking is not in PENDING state' });
    }

    // Re-check availability
    const bookedQty = await getBookedQuantity(booking.product._id, booking.startDate, booking.endDate, booking._id);
    const availableQty = booking.product.rentalInventory - bookedQty;
    if (availableQty < booking.quantity) {
      return res.status(409).json({ success: false, message: 'No longer available for those dates' });
    }

    booking.status = 'APPROVED';
    await booking.save();

    const message = `Your request to rent "${booking.product.title}" has been approved. Contact the owner to arrange pickup.`;
    await createNotification(
      booking.renter._id,
      'Rental Request Approved!',
      message,
      'BOOKING',
      booking._id.toString(),
      'RentalBooking'
    );

    if (booking.renter?.email) {
      sendEmailAsync({
        to: booking.renter.email,
        ...rentalStatusEmail({
          recipientName: booking.renter.name,
          productTitle: booking.product.title,
          status: 'APPROVED',
          message,
          startDate: booking.startDate,
          endDate: booking.endDate,
        }),
      });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject rental request (owner)
// @route   PATCH /api/rentals/:id/reject
exports.rejectRental = async (req, res, next) => {
  try {
    const booking = await RentalBooking.findById(req.params.id)
      .populate('product', 'title')
      .populate('renter', 'name email');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (!['PENDING', 'APPROVED'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot reject this booking' });
    }

    booking.status = 'REJECTED';
    booking.cancellationReason = req.body.reason || 'Rejected by owner';
    await booking.save();

    const message = `Your rental request for "${booking.product.title}" was rejected. Reason: ${booking.cancellationReason}`;
    await createNotification(
      booking.renter._id,
      'Rental Request Rejected',
      message,
      'BOOKING',
      booking._id.toString(),
      'RentalBooking'
    );

    if (booking.renter?.email) {
      sendEmailAsync({
        to: booking.renter.email,
        ...rentalStatusEmail({
          recipientName: booking.renter.name,
          productTitle: booking.product.title,
          status: 'REJECTED',
          message,
          startDate: booking.startDate,
          endDate: booking.endDate,
        }),
      });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Confirm pickup (owner marks as ACTIVE)
// @route   PATCH /api/rentals/:id/pickup
exports.pickupRental = async (req, res, next) => {
  try {
    const booking = await RentalBooking.findById(req.params.id)
      .populate('product', 'title')
      .populate('renter', 'name email');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (booking.status !== 'APPROVED') {
      return res.status(400).json({ success: false, message: 'Booking must be APPROVED before pickup' });
    }

    booking.status = 'ACTIVE';
    booking.pickupConfirmedAt = new Date();
    await booking.save();

    const message = `Pickup confirmed for "${booking.product.title}". Please return it by ${booking.endDate.toDateString()}.`;
    await createNotification(
      booking.renter._id,
      'Equipment Picked Up',
      message,
      'BOOKING',
      booking._id.toString(),
      'RentalBooking'
    );

    if (booking.renter?.email) {
      sendEmailAsync({
        to: booking.renter.email,
        ...rentalStatusEmail({
          recipientName: booking.renter.name,
          productTitle: booking.product.title,
          status: 'ACTIVE',
          message,
          startDate: booking.startDate,
          endDate: booking.endDate,
        }),
      });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Confirm return (owner marks as RETURNED)
// @route   PATCH /api/rentals/:id/return
exports.returnRental = async (req, res, next) => {
  try {
    const booking = await RentalBooking.findById(req.params.id)
      .populate('product', 'title rentalPricePerDay')
      .populate('renter', 'name email');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (!['ACTIVE', 'OVERDUE'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Booking must be ACTIVE to confirm return' });
    }

    const returnDate = new Date();
    const lateFee = calculateLateFee(booking.endDate, returnDate, booking.product.rentalPricePerDay, booking.quantity);

    booking.status = 'RETURNED';
    booking.returnConfirmedAt = returnDate;
    booking.lateFee = lateFee;
    booking.totalAmount = booking.rentalAmount + booking.depositAmount + lateFee;
    await booking.save();

    const message = `Return confirmed for "${booking.product.title}". ${lateFee > 0 ? `Late fee applied: ₹${lateFee}` : 'Thank you for returning on time!'}`;
    await createNotification(
      booking.renter._id,
      'Equipment Returned',
      message,
      'BOOKING',
      booking._id.toString(),
      'RentalBooking'
    );

    if (booking.renter?.email) {
      sendEmailAsync({
        to: booking.renter.email,
        ...rentalStatusEmail({
          recipientName: booking.renter.name,
          productTitle: booking.product.title,
          status: 'RETURNED',
          message,
          startDate: booking.startDate,
          endDate: booking.endDate,
          lateFee,
        }),
      });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel rental
// @route   PATCH /api/rentals/:id/cancel
exports.cancelRental = async (req, res, next) => {
  try {
    const booking = await RentalBooking.findById(req.params.id)
      .populate('product', 'title')
      .populate('renter', 'name email')
      .populate('owner', 'name email');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const isRenter = booking.renter._id.toString() === req.user._id.toString();
    const isOwner = booking.owner._id.toString() === req.user._id.toString();
    if (!isRenter && !isOwner) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (!['PENDING', 'APPROVED'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'This booking cannot be cancelled' });
    }

    booking.status = 'CANCELLED';
    booking.cancellationReason = req.body.reason || 'Cancelled by user';
    await booking.save();

    const notifyUser = isRenter ? booking.owner : booking.renter;
    const message = `The booking for "${booking.product.title}" has been cancelled. Reason: ${booking.cancellationReason}`;
    await createNotification(
      notifyUser._id,
      'Rental Booking Cancelled',
      message,
      'BOOKING',
      booking._id.toString(),
      'RentalBooking'
    );

    if (notifyUser?.email) {
      sendEmailAsync({
        to: notifyUser.email,
        ...rentalStatusEmail({
          recipientName: notifyUser.name,
          productTitle: booking.product.title,
          status: 'CANCELLED',
          message,
          startDate: booking.startDate,
          endDate: booking.endDate,
        }),
      });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};
