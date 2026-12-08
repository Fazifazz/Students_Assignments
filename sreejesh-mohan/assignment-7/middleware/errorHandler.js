// Centralized Express error-handling middleware (4 parameters: err, req, res, next)
function errorHandler(err, req, res, next) {
  // Mongoose validation error (missing required fields or invalid enum value)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', ')
    });
  }

  // Mongoose CastError (malformed MongoDB ObjectId such as /api/notes/999)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid note ID format'
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server Error'
  });
}

module.exports = errorHandler;
