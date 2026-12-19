import bcrypt from "bcryptjs";
import { ROLES } from "../config/constants.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

// Compared against when the email is unknown, so a failed login takes the same
// time whether or not the account exists.
const DUMMY_HASH = bcrypt.hashSync("shopnest-timing-guard", 10);

const serializeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register  (public)
 * Body: { name, email, password }. Any `role` sent by the client is ignored:
 * every self-registered account is a normal user.
 */
export async function register(req, res) {
  const { name, email, password } = req.body;

  if (await User.exists({ email })) {
    throw new ApiError(409, "An account with this email already exists", [
      { field: "email", message: "An account with this email already exists" },
    ]);
  }

  const user = await User.create({ name, email, password, role: ROLES.USER });

  res.status(201).json({
    success: true,
    message: "Registration successful",
    token: generateToken(user),
    user: serializeUser(user),
  });
}

/**
 * POST /api/auth/login  (public)
 * Body: { email, password }
 */
export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  const passwordOk = user ? await user.matchPassword(password) : await bcrypt.compare(password, DUMMY_HASH);

  if (!user || !passwordOk) {
    throw new ApiError(401, "Invalid email or password");
  }

  res.json({
    success: true,
    message: "Login successful",
    token: generateToken(user),
    user: serializeUser(user),
  });
}

/**
 * GET /api/auth/me  (authenticated)
 * Returns the user attached by the auth middleware.
 */
export async function getMe(req, res) {
  res.json({ success: true, user: serializeUser(req.user) });
}
