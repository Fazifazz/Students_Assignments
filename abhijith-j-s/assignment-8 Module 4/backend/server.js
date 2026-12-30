import config, { validateEnv } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import app from "./app.js";

validateEnv();

process.on("unhandledRejection", (reason) => {
  console.error("💥 Unhandled promise rejection:", reason);
  process.exit(1);
});

async function start() {
  // Do not accept requests until the database is reachable.
  await connectDB(config.mongoUri);

  const server = app.listen(config.port, () => {
    console.log(`🚀 ShopNest API listening on port ${config.port} (${config.nodeEnv})`);
    console.log(`   Allowed origins: ${config.clientUrls.join(", ")}`);
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} received — shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      console.log("👋 Server closed");
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

start().catch((err) => {
  console.error("❌ Failed to start server:", err.message);
  process.exit(1);
});
