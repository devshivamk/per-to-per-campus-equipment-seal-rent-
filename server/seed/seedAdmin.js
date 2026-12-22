require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const dns = require('dns');
if (process.env.MONGO_URI && process.env.MONGO_URI.startsWith('mongodb+srv')) {
  try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch (e) {}
}
const mongoose = require('mongoose');
const User = require('../models/User');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ email: 'admin@campusgear.com' });
    if (existing) {
      console.log('Admin user already exists. Skipping.');
      process.exit(0);
    }

    await User.create({
      name: 'Platform Admin',
      email: 'admin@campusgear.com',
      passwordHash: 'Admin@123', // pre-save hook will hash this
      role: 'admin',
      isVerified: true,
      college: 'CampusGear HQ',
      branch: 'Administration',
    });

    console.log('✓ Admin user created:');
    console.log('  Email: admin@campusgear.com');
    console.log('  Password: Admin@123');
    console.log('\n⚠️  Change the admin password after first login!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
