const mongoose = require('mongoose');

/**
 * Connects the application to MongoDB using the MONGO_URI environment variable.
 * If USE_MEMORY_DB=true is set in development, starts an in-memory MongoDB instance
 * via mongodb-memory-server so the app can run without an external database.
 */
const connectDB = async () => {
  let mongoUri = process.env.MONGO_URI;

  if (process.env.USE_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri();
    console.log('Using in-memory MongoDB (data will reset when server stops)');
  }

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
