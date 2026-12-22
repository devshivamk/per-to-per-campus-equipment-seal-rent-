require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const dns = require('dns');
if (process.env.MONGO_URI && process.env.MONGO_URI.startsWith('mongodb+srv')) {
  try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch (e) {}
}
const mongoose = require('mongoose');
const Category = require('../models/Category');

const categories = [
  { name: 'Electronics & Arduino Kits', description: 'Microcontrollers, sensors, modules and electronic components', icon: 'cpu' },
  { name: 'Laptops & Computer Accessories', description: 'Laptops, chargers, mice, keyboards and peripherals', icon: 'laptop' },
  { name: 'Scientific Calculators', description: 'Graphing and scientific calculators for engineering', icon: 'calculator' },
  { name: 'Engineering Drawing Instruments', description: 'Drafting sets, scales, templates and drawing tools', icon: 'pencil-ruler' },
  { name: 'Mechanical Tools', description: 'Hand tools, measuring instruments and equipment', icon: 'wrench' },
  { name: 'Electrical Lab Equipment', description: 'Oscilloscopes, multimeters, power supplies', icon: 'zap' },
  { name: 'Civil Engineering Instruments', description: 'Surveying equipment, levels, theodolites', icon: 'compass' },
  { name: 'Books & Academic Resources', description: 'Textbooks, reference books and study materials', icon: 'book-open' },
  { name: 'Cameras & AV Equipment', description: 'DSLR cameras, tripods, lenses, microphones', icon: 'camera' },
  { name: 'Sports Equipment', description: 'Sports gear, balls, rackets and fitness equipment', icon: 'activity' },
  { name: 'Other College Essentials', description: 'Lab coats, safety equipment, stationery and more', icon: 'package' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    let created = 0;
    let skipped = 0;

    for (const cat of categories) {
      const existing = await Category.findOne({ name: cat.name });
      if (!existing) {
        await Category.create(cat);
        console.log(`✓ Created: ${cat.name}`);
        created++;
      } else {
        console.log(`- Skipped (exists): ${cat.name}`);
        skipped++;
      }
    }

    console.log(`\nDone! Created: ${created}, Skipped: ${skipped}`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
