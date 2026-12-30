export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function sendError(response, status, code, message, details) {
  return response.status(status).json({
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  });
}

export function notFoundHandler(request, _response, next) {
  next(
    new ApiError(
      404,
      "NOT_FOUND",
      `Route not found: ${request.method} ${request.originalUrl}`,
    ),
  );
}

export function errorHandler(error, _request, response, _next) {
  if (error instanceof ApiError) {
    return sendError(
      response,
      error.status,
      error.code,
      error.message,
      error.details,
    );
  }

  if (error.name === "ValidationError") {
    const details = Object.values(error.errors).map(({ path, message }) => ({
      path,
      message,
    }));
    return sendError(response, 400, "VALIDATION_ERROR", "Data validation failed.", details);
  }

  if (error.name === "CastError") {
    return sendError(response, 400, "INVALID_DATA", "Invalid data.");
  }

  if (error.code === 11000) {
    const message = error.keyPattern?.email
      ? "An account with this email already exists."
      : "A record with this value already exists.";
    return sendError(response, 409, "DUPLICATE_RESOURCE", message);
  }

  if (error.type === "entity.parse.failed") {
    return sendError(response, 400, "INVALID_JSON", "Request body contains invalid JSON.");
  }

  const status = Number(error.status || error.statusCode);
  if (status >= 400 && status < 500) {
    return sendError(
      response,
      status,
      "REQUEST_ERROR",
      error.message || "Invalid request.",
    );
  }

  console.error(error);
  return sendError(
    response,
    500,
    "INTERNAL_SERVER_ERROR",
    "An unexpected error occurred.",
  );
}
