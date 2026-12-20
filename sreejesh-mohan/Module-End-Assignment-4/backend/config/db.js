const mongoose = require('mongoose');

/**
 * Connects the Express server to MongoDB using Mongoose.
 * The connection string is read from process.env.MONGO_URI so
 * secrets are never hardcoded in source control.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1); // Exit with failure so the server doesn't run without a DB
  }
};

module.exports = connectDB;
