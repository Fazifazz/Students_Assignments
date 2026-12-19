import dotenv from "dotenv";

// Load variables from backend/.env (no-op on Render/Railway, where they are set in the dashboard).
dotenv.config({ quiet: true });

const splitList = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const nodeEnv = process.env.NODE_ENV || "development";

const parseTrustProxy = (value) => {
  if (value === undefined || value === "") return nodeEnv === "production" ? 1 : false;
  if (value === "true") return true;
  if (value === "false") return false;
  const asNumber = Number(value);
  return Number.isInteger(asNumber) ? asNumber : value;
};

const config = {
  nodeEnv,
  isProduction: nodeEnv === "production",
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI?.trim(),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
  // Comma-separated list, e.g. "http://localhost:5173,https://shopnest.netlify.app"
  clientUrls: splitList(process.env.CLIENT_URL || "http://localhost:5173"),
  // Render/Railway sit behind a proxy; needed so rate limiting sees the real client IP.
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX) || 50,
};

/**
 * Fail fast with a clear message when required settings are missing,
 * instead of crashing later with a confusing driver or JWT error.
 */
export function validateEnv() {
  const problems = [];
  if (!config.mongoUri) problems.push("MONGO_URI is not set (MongoDB Atlas connection string).");
  if (!config.jwtSecret) problems.push("JWT_SECRET is not set.");
  else if (config.jwtSecret.length < 32) {
    const msg = "JWT_SECRET should be at least 32 characters long.";
    if (config.isProduction) problems.push(msg);
    else console.warn(`⚠️  ${msg}`);
  }

  if (problems.length > 0) {
    console.error("❌ Invalid environment configuration:");
    problems.forEach((p) => console.error(`   - ${p}`));
    console.error("   Copy .env.example to .env and fill in the values.");
    process.exit(1);
  }
}

export default config;
