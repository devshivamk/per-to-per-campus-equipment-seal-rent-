const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  priceSnapshot: { type: Number, required: true }, // price at time of order
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED', 'DISPUTED'],
    default: 'PENDING'
  },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
  paymentId: { type: String },
  handoverConfirmedAt: { type: Date },
  cancellationReason: { type: String },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
