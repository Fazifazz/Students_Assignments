/**
 * An error with an HTTP status code. Throw it anywhere in a route,
 * controller or middleware; errorMiddleware turns it into a JSON response.
 *
 *   throw new ApiError(404, "Product not found");
 *   throw new ApiError(400, "Validation failed", [{ field: "price", message: "..." }]);
 */
export default class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    if (errors) this.errors = errors;
  }
}
