import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import { config } from "../config/env.js";
import { ApiError, sendError } from "./errorMiddleware.js";

function unauthorized(response) {
  response.set("WWW-Authenticate", "Bearer");
  return sendError(
    response,
    401,
    "UNAUTHORIZED",
    "Invalid or missing authentication token.",
  );
}

export async function authenticate(request, response, next) {
  const authorization = request.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(\S+)$/i);
  if (!match) return unauthorized(response);

  let payload;
  try {
    payload = jwt.verify(match[1], config.jwtSecret);
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return unauthorized(response);
    }
    return next(error);
  }

  if (
    payload === null ||
    typeof payload !== "object" ||
    typeof payload.sub !== "string" ||
    !mongoose.isValidObjectId(payload.sub)
  ) {
    return unauthorized(response);
  }

  const user = await User.findById(payload.sub).select("_id name email role").lean();
  if (!user) return unauthorized(response);

  request.user = {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
  next();
}

export function requireAdmin(request, _response, next) {
  if (request.user?.role !== "admin") {
    return next(new ApiError(403, "FORBIDDEN", "Administrator access is required."));
  }
  next();
}
