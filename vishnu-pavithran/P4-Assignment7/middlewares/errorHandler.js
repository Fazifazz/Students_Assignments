function errorHandler(err, req, res, next) {
  console.error("[ERROR]", err.message);

  // Duplicate key (unique): for example, the same email twice
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res
      .status(400)
      .json({ success: false, message: `${field} already exists` });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Id is not valid" });
  }

  const statusCode = err.statusCode || 500;
  res
    .status(statusCode)
    .json({ success: false, message: err.message } || "Internal server error");
}

module.exports = errorHandler;
