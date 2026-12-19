const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connect to MongoDB. Mongoose buffers model calls until the connection is ready.
 */
async function connectDB(uri = env.mongoUri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
  });
  return mongoose.connection;
}

module.exports = { connectDB };
