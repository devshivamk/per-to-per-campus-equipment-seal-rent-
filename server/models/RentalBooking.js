const mongoose = require('mongoose');

const rentalBookingSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  startDate: { type: Date },
  endDate: { type: Date },
  durationDays: { type: Number },
  rentalAmount: { type: Number },
  depositAmount: { type: Number },
  lateFee: { type: Number, default: 0 },
  totalAmount: { type: Number },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'RETURNED', 'CANCELLED', 'OVERDUE', 'DISPUTED'], default: 'PENDING' },
  pickupConfirmedAt: { type: Date },
  returnConfirmedAt: { type: Date },
  cancellationReason: { type: String },
  disputeNote: { type: String },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
  paymentId: { type: String },
  quantity: { type: Number, default: 1 }
}, { timestamps: true });

module.exports = mongoose.model('RentalBooking', rentalBookingSchema);
