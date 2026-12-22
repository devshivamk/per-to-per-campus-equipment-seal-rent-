const Order = require('../models/Order');
const Product = require('../models/Product');
const { createNotification } = require('../utils/notificationHelper');
const { paginate, paginationMeta } = require('../utils/pagination');
const { sendEmailAsync } = require('../utils/sendEmail');
const {
  orderPlacedBuyerEmail,
  orderPlacedSellerEmail,
  orderStatusEmail,
} = require('../utils/emailTemplates');

// @desc    Create order
// @route   POST /api/orders
exports.createOrder = async (req, res, next) => {
  try {
    const { productId, quantity = 1, notes } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    const product = await Product.findById(productId).populate('owner', 'name email');
    if (!product || !product.isActive || product.moderationStatus !== 'approved') {
      return res.status(404).json({ success: false, message: 'Product not found or not available' });
    }
    if (!['SALE', 'BOTH'].includes(product.listingType)) {
      return res.status(400).json({ success: false, message: 'This product is not available for sale' });
    }
    const sellerId = product.owner?._id || product.owner;
    if (sellerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot order your own product' });
    }
    if (product.saleInventory < Number(quantity)) {
      return res.status(409).json({ success: false, message: `Only ${product.saleInventory} unit(s) available` });
    }

    // Snapshot price at time of order
    const priceSnapshot = product.salePrice;
    const totalAmount = priceSnapshot * Number(quantity);

    const order = await Order.create({
      buyer: req.user._id,
      seller: sellerId,
      product: productId,
      quantity: Number(quantity),
      priceSnapshot,
      totalAmount,
      notes,
      status: 'PENDING',
    });

    await createNotification(
      sellerId,
      'New Purchase Order',
      `${req.user.name} has placed an order for "${product.title}" (Qty: ${quantity}).`,
      'ORDER',
      order._id.toString(),
      'Order'
    );

    sendEmailAsync({
      to: req.user.email,
      ...orderPlacedBuyerEmail({
        buyerName: req.user.name,
        productTitle: product.title,
        quantity,
        totalAmount,
        campus: product.campus,
      }),
    });

    if (product.owner?.email) {
      sendEmailAsync({
        to: product.owner.email,
        ...orderPlacedSellerEmail({
          sellerName: product.owner.name,
          buyerName: req.user.name,
          productTitle: product.title,
          quantity,
          totalAmount,
        }),
      });
    }

    await order.populate([
      { path: 'product', select: 'title images campus salePrice' },
      { path: 'buyer', select: 'name email' },
    ]);

    res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// @desc    Get buyer's orders
// @route   GET /api/orders/mine
exports.getMyOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { buyer: req.user._id };
    if (status) filter.status = status;

    const total = await Order.countDocuments(filter);
    const query = Order.find(filter)
      .populate('product', 'title images campus salePrice')
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 });
    const orders = await paginate(query, page, limit);

    res.json({ success: true, orders, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Get seller's orders
// @route   GET /api/orders/seller
exports.getSellerOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { seller: req.user._id };
    if (status) filter.status = status;

    const total = await Order.countDocuments(filter);
    const query = Order.find(filter)
      .populate('product', 'title images campus salePrice')
      .populate('buyer', 'name email phone college')
      .sort({ createdAt: -1 });
    const orders = await paginate(query, page, limit);

    res.json({ success: true, orders, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('product', 'title images campus salePrice description')
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone college');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const isBuyer = order.buyer._id.toString() === req.user._id.toString();
    const isSeller = order.seller._id.toString() === req.user._id.toString();
    if (!isBuyer && !isSeller && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// @desc    Update order status (seller)
// @route   PATCH /api/orders/:id/status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    const validTransitions = {
      PENDING: ['ACCEPTED', 'CANCELLED'],
      ACCEPTED: ['READY_FOR_PICKUP', 'CANCELLED'],
      READY_FOR_PICKUP: ['CANCELLED'],
    };

    const order = await Order.findById(req.params.id)
      .populate('product', 'title saleInventory')
      .populate('buyer', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!validTransitions[order.status]?.includes(status)) {
      return res.status(400).json({ success: false, message: `Cannot transition from ${order.status} to ${status}` });
    }

    // When accepting, atomically decrement inventory
    if (status === 'ACCEPTED') {
      const updated = await Product.findOneAndUpdate(
        { _id: order.product._id, saleInventory: { $gte: order.quantity } },
        { $inc: { saleInventory: -order.quantity } },
        { new: true }
      );
      if (!updated) {
        return res.status(409).json({ success: false, message: 'Insufficient inventory to accept order' });
      }
    }

    order.status = status;
    if (reason) order.cancellationReason = reason;
    await order.save();

    await createNotification(
      order.buyer._id,
      `Order ${status}`,
      `Your order for "${order.product.title}" is now ${status.replace(/_/g, ' ').toLowerCase()}.`,
      'ORDER',
      order._id.toString(),
      'Order'
    );

    if (order.buyer?.email) {
      sendEmailAsync({
        to: order.buyer.email,
        ...orderStatusEmail({
          recipientName: order.buyer.name,
          productTitle: order.product.title,
          status,
          totalAmount: order.totalAmount,
        }),
      });
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// @desc    Buyer confirms handover (COMPLETED)
// @route   PATCH /api/orders/:id/confirm-handover
exports.confirmHandover = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('product', 'title')
      .populate('seller', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the buyer can confirm handover' });
    }
    if (order.status !== 'READY_FOR_PICKUP') {
      return res.status(400).json({ success: false, message: 'Order must be READY_FOR_PICKUP before confirming handover' });
    }

    order.status = 'COMPLETED';
    order.handoverConfirmedAt = new Date();
    await order.save();

    await createNotification(
      order.seller._id,
      'Order Completed',
      `Buyer confirmed receipt of "${order.product.title}". Payment is confirmed.`,
      'ORDER',
      order._id.toString(),
      'Order'
    );

    if (order.seller?.email) {
      sendEmailAsync({
        to: order.seller.email,
        ...orderStatusEmail({
          recipientName: order.seller.name,
          productTitle: order.product.title,
          status: 'COMPLETED',
          totalAmount: order.totalAmount,
        }),
      });
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
