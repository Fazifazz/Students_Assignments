// utils/handleError.js
// One shared place that turns errors into the right HTTP response,
// so every controller can stay short.

// 404 response for a missing note (used by controllers and by handleError below)
const sendNotFound = (res, id) => {
  return res.status(404).json({
    success: false,
    message: `Note with id ${id} not found`,
  });
};

// Call this inside a controller's catch block: catch (error) { return handleError(res, error); }
const handleError = (res, error) => {
  // 404: the :id in the URL is not a valid MongoDB ObjectId (e.g. /api/notes/abc).
  // Mongoose throws a CastError whose path is "_id". It is "not found", never a 500.
  if (error.name === 'CastError' && error.path === '_id') {
    return sendNotFound(res, error.value);
  }

  // 400: Mongoose validation failed (missing/blank title or content, bad category)
  if (error.name === 'ValidationError') {
    // A wrong data type (e.g. title sent as an object) gives a long technical message,
    // so we replace it with a short readable one.
    const errors = Object.values(error.errors).map((e) =>
      e.name === 'CastError' ? `${e.path} has an invalid value` : e.message
    );
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // 400: another CastError, e.g. title sent as an object instead of text
  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [`${error.path} has an invalid value`],
    });
  }

  // 500: anything unexpected. Log the real error for us, send a generic message to the client.
  console.error('Unexpected error:', error);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

module.exports = { handleError, sendNotFound };
