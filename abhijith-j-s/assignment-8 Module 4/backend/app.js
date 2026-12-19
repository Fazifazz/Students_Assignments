import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import config from "./config/env.js";
import { getDbState } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import ApiError from "./utils/ApiError.js";

const app = express();

app.set("trust proxy", config.trustProxy);

// ---- Security & parsing ----------------------------------------------------
app.use(helmet());

// Allow the React app (localhost:5173 in development, the Netlify URL in
// production). Requests with no Origin header (Postman, curl, server-to-server)
// are allowed; browsers on any other site are refused.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.clientUrls.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, `CORS: origin ${origin} is not allowed`));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  })
);

app.use(express.json({ limit: "10kb" }));

if (config.nodeEnv !== "test") {
  app.use(morgan(config.isProduction ? "combined" : "dev"));
}

// ---- Health ----------------------------------------------------------------
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "ShopNest API is running",
    endpoints: {
      health: "GET /api/health",
      auth: ["POST /api/auth/register", "POST /api/auth/login", "GET /api/auth/me"],
      products: [
        "GET /api/products?category=&maxPrice=",
        "GET /api/products/:id",
        "POST /api/products (admin)",
        "PUT /api/products/:id (admin)",
        "DELETE /api/products/:id (admin)",
      ],
      orders: [
        "POST /api/orders",
        "GET /api/orders/my",
        "GET /api/orders/:id",
        "GET /api/orders (admin)",
        "PUT /api/orders/:id/status (admin)",
      ],
    },
  });
});

app.get("/api/health", (_req, res) => {
  const database = getDbState();
  res.status(database === "connected" ? 200 : 503).json({
    success: database === "connected",
    status: database === "connected" ? "ok" : "degraded",
    database,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ---- API routes ------------------------------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// ---- Errors (must be last) -------------------------------------------------
app.use(notFound);
app.use(errorHandler);

export default app;
