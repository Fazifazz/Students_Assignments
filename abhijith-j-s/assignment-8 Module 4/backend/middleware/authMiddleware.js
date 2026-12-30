import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import config from "../config/env.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

/**
 * Require a valid JWT in the `Authorization: Bearer <token>` header.
 * On success the user document (without password) is attached to req.user.
 */
export async function protect(req, _res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Not authorized: no token provided");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Not authorized: token has expired, please log in again"
        : "Not authorized: invalid token";
    throw new ApiError(401, message);
  }

  if (!mongoose.isValidObjectId(decoded.id)) {
    throw new ApiError(401, "Not authorized: invalid token");
  }

  // Re-read the user so deleted accounts and role changes take effect immediately.
  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, "Not authorized: user no longer exists");
  }

  req.user = user;
  next();
}
