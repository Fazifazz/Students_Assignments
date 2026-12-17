import cors from "cors";
import express from "express";
import { config } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import {
  ApiError,
  errorHandler,
  notFoundHandler,
} from "./middleware/errorMiddleware.js";
import orderRoutes from "./routes/orderRoutes.js";
import productRoutes from "./routes/productRoutes.js";

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new ApiError(403, "CORS_ORIGIN_DENIED", "Origin is not allowed."));
    },
  }),
);
app.use(express.json());
app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
