const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the provided URI.
 * Throws when the connection fails so startup errors are explicit.
 */
async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MongoDB connection URI is required.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

/**
 * Gracefully disconnect from MongoDB.
 */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
