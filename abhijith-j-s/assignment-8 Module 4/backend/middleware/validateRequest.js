import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

/**
 * Runs after a list of express-validator checks. If any failed, responds 400
 * with every problem listed as { field, message } (first message per field).
 */
export default function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result
    .array({ onlyFirstError: true })
    .map((err) => ({ field: err.type === "field" ? err.path : err.type, message: err.msg }));

  throw new ApiError(400, "Validation failed", errors);
}
