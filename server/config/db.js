const dns = require('dns');
const mongoose = require('mongoose');

// Fallback to reliable public DNS if local ISP DNS fails on SRV records
if (process.env.MONGO_URI && process.env.MONGO_URI.startsWith('mongodb+srv')) {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch (e) {
    // ignore if not permitted
  }
}

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  const conn = await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`✅ MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
