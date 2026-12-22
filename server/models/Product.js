const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  images: [{ url: String, publicId: String }],
  condition: { type: String, enum: ['New', 'Like New', 'Good', 'Fair'], required: true },
  listingType: { type: String, enum: ['RENT', 'SALE', 'BOTH'], required: true },
  rentalPricePerDay: { type: Number },
  rentalPricePerHour: { type: Number },
  salePrice: { type: Number },
  securityDeposit: { type: Number, default: 0 },
  rentalInventory: { type: Number, default: 1 },
  saleInventory: { type: Number, default: 0 },
  campus: { type: String, required: true },
  moderationStatus: { type: String, enum: ['pending', 'approved', 'rejected', 'flagged'], default: 'approved' },
  isActive: { type: Boolean, default: true },
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

productSchema.index({ title: 'text', description: 'text', campus: 'text' });

module.exports = mongoose.model('Product', productSchema);
