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

let isConnecting = false;

const connectDB = async () => {
  if (isConnecting) return;
  isConnecting = true;
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    isConnecting = false;
  } catch (err) {
    console.error('⚠️ DB connection error:', err.message);
    console.log('📌 Note: If using MongoDB Atlas Free Tier (M0), check if your cluster is paused at https://cloud.mongodb.com and click "Resume". Retrying in 15 seconds...');
    isConnecting = false;
    setTimeout(connectDB, 15000);
  }
};

module.exports = connectDB;
