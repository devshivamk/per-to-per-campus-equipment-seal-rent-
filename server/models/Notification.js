const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['BOOKING', 'ORDER', 'REVIEW', 'SYSTEM', 'ADMIN'], default: 'SYSTEM' },
  isRead: { type: Boolean, default: false },
  relatedId: { type: String },
  relatedType: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
