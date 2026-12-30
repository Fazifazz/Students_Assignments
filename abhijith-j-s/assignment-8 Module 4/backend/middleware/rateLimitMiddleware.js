import { rateLimit } from "express-rate-limit";
import config from "../config/env.js";
import ApiError from "../utils/ApiError.js";

/**
 * Slows down password guessing on /api/auth: only failed attempts count,
 * so normal sign-ins are never blocked.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.authRateLimitMax,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new ApiError(429, "Too many failed attempts. Please wait 15 minutes and try again.")),
});
