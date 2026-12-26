jest.mock('mongoose', () => ({
  connect: jest.fn(),
}));

const mongoose = require('mongoose');
const connectDB = require('../config/db');

describe('connectDB', () => {
  const originalMongoUri = process.env.MONGO_URI;

  afterEach(() => {
    jest.clearAllMocks();
    if (originalMongoUri === undefined) {
      delete process.env.MONGO_URI;
    } else {
      process.env.MONGO_URI = originalMongoUri;
    }
  });

  test('rejects when MongoDB is not configured', async () => {
    delete process.env.MONGO_URI;

    await expect(connectDB()).rejects.toThrow('MONGO_URI is not configured');
    expect(mongoose.connect).not.toHaveBeenCalled();
  });

  test('propagates a failed MongoDB connection', async () => {
    const connectionError = new Error('MongoDB unavailable');
    process.env.MONGO_URI = 'mongodb://localhost:27017/campusgear';
    mongoose.connect.mockRejectedValue(connectionError);

    await expect(connectDB()).rejects.toBe(connectionError);
  });
});
