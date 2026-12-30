import jwt from "jsonwebtoken";
import config from "../config/env.js";

/** Sign a JWT that identifies the user. The role is re-read from the database on every request. */
export default function generateToken(user) {
  return jwt.sign({ id: user._id.toString() }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    algorithm: "HS256",
  });
}
