require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Product = require('../models/Product');

async function fix() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const products = await Product.find({});
  for (const p of products) {
    if (!p.images || p.images.length === 0 || p.images[0].url.includes('placeholder')) {
      let sampleUrl = 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80';
      const titleLower = p.title.toLowerCase();
      if (titleLower.includes('calc')) {
        sampleUrl = 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800&auto=format&fit=crop&q=80';
      } else if (titleLower.includes('scale') || titleLower.includes('roller')) {
        sampleUrl = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80';
      } else if (titleLower.includes('draft')) {
        sampleUrl = 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80';
      }
      p.images = [{ url: sampleUrl, publicId: `img-${p._id}` }];
      await p.save();
      console.log(`Updated images for: ${p.title}`);
    }
  }

  console.log('All product images verified and updated!');
  process.exit(0);
}

fix().catch(err => {
  console.error(err);
  process.exit(1);
});
