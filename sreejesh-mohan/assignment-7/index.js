require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const noteRoutes = require('./routes/noteRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_URI = process.env.DB_URI;

// Middleware to parse JSON request bodies
app.use(express.json());

// Root test route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Notes REST API with MongoDB (Assignment 7)'
  });
});

// Mount the Notes router
app.use('/api/notes', noteRoutes);

// 404 Fallback and centralized error handler
app.use(notFound);
app.use(errorHandler);

if (!DB_URI) {
  console.error('MongoDB connection failed: DB_URI is missing in .env');
  process.exit(1);
}

// Connect to MongoDB, then start the server
mongoose
  .connect(DB_URI)
  .then(() => {
    console.log('Connected to MongoDB successfully');
    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
