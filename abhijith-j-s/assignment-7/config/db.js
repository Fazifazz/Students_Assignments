// config/db.js
// Connects the app to MongoDB using Mongoose.
// The connection string is NOT written here; it is read from the .env file.

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Fail early with a clear message if .env is missing or empty
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not set. Copy .env.example to .env and fill it in.');
    }

    // serverSelectionTimeoutMS: give up after 5 seconds if MongoDB is unreachable
    // (the default is 30 seconds, which feels like the app has frozen)
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1); // stop the app: it cannot work without a database
  }
};

module.exports = { connectDB };
