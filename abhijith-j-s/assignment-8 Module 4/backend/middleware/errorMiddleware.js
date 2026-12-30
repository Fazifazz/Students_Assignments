import mongoose from "mongoose";
import config from "../config/env.js";
import ApiError from "../utils/ApiError.js";

/** 404 for any route that no router handled. */
export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

const describeValue = (value) => {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

/** Translate known error types into { statusCode, message, errors }. */
function normalizeError(err) {
  // Errors we threw on purpose.
  if (err instanceof ApiError) {
    return { statusCode: err.statusCode, message: err.message, errors: err.errors };
  }

  // Invalid MongoDB ObjectId (e.g. GET /api/products/abc).
  if (err instanceof mongoose.Error.CastError) {
    const field = err.path === "_id" ? "id" : err.path;
    return {
      statusCode: 400,
      message: `Invalid ${field}: ${describeValue(err.value)}`,
      errors: [{ field, message: `Invalid ${field}` }],
    };
  }

  // Mongoose schema validation.
  if (err instanceof mongoose.Error.ValidationError) {
    return {
      statusCode: 400,
      message: "Validation failed",
      errors: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    };
  }

  // Duplicate key (unique index), e.g. an email that is already registered.
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0] || "field";
    const message =
      field === "email" ? "An account with this email already exists" : `Duplicate value for ${field}`;
    return { statusCode: 409, message, errors: [{ field, message }] };
  }

  // JWT problems that escaped the auth middleware.
  if (err?.name === "TokenExpiredError") {
    return { statusCode: 401, message: "Not authorized: token has expired, please log in again" };
  }
  if (err?.name === "JsonWebTokenError") {
    return { statusCode: 401, message: "Not authorized: invalid token" };
  }

  // Body parser errors.
  if (err?.type === "entity.parse.failed") {
    return { statusCode: 400, message: "Malformed JSON in request body" };
  }
  if (err?.type === "entity.too.large") {
    return { statusCode: 413, message: "Request body is too large" };
  }

  // Database unreachable / connection dropped.
  if (
    err instanceof mongoose.Error.MongooseServerSelectionError ||
    ["MongoNetworkError", "MongoServerSelectionError", "MongoNotConnectedError"].includes(err?.name)
  ) {
    return { statusCode: 503, message: "Database is temporarily unavailable, please try again shortly" };
  }

  // Other errors that carry an HTTP status (e.g. from Express itself).
  const status = Number(err?.statusCode || err?.status);
  if (status >= 400 && status < 500) {
    return { statusCode: status, message: err.expose === false ? "Bad request" : err.message };
  }

  return { statusCode: 500, message: "Internal server error", unexpected: true };
}

// Express recognises error handlers by their four arguments, so `next` must stay.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const { statusCode, message, errors, unexpected } = normalizeError(err);

  if (statusCode >= 500) {
    console.error(`💥 ${req.method} ${req.originalUrl} ->`, err);
  }

  const body = { success: false, message };
  if (errors?.length) body.errors = errors;
  if (!config.isProduction) {
    if (unexpected && err?.message) body.detail = err.message;
    if (statusCode >= 500 && err?.stack) body.stack = err.stack;
  }

  res.status(statusCode).json(body);
}
