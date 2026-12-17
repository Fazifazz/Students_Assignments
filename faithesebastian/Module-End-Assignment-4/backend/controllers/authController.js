import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { config } from "../config/env.js";
import { ApiError } from "../middleware/errorMiddleware.js";

const emailPattern = /^\S+@\S+\.\S+$/;

function isObjectBody(body) {
  return body !== null && typeof body === "object" && !Array.isArray(body);
}

function createToken(user) {
  return jwt.sign({ sub: String(user._id) }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(request, response) {
  if (!isObjectBody(request.body)) {
    throw new ApiError(400, "INVALID_BODY", "Request body must be an object.");
  }

  const { name, email, password } = request.body;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof email !== "string" ||
    !emailPattern.test(email.trim()) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new ApiError(
      400,
      "INVALID_CREDENTIALS",
      "Provide a name, valid email, and password between 8 and 72 bytes.",
    );
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  });

  response.status(201).json({
    token: createToken(user),
    user: publicUser(user),
  });
}

export async function login(request, response) {
  if (!isObjectBody(request.body)) {
    throw new ApiError(400, "INVALID_BODY", "Request body must be an object.");
  }

  const { email, password } = request.body;
  if (
    typeof email !== "string" ||
    !emailPattern.test(email.trim()) ||
    typeof password !== "string"
  ) {
    throw new ApiError(
      400,
      "INVALID_CREDENTIALS",
      "Provide a valid email and password.",
    );
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  response.json({
    token: createToken(user),
    user: publicUser(user),
  });
}

export function getCurrentUser(request, response) {
  response.json({ user: request.user });
}
