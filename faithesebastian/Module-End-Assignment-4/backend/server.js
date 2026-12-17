import app from "./app.js";
import { connectToDatabase } from "./config/db.js";
import { config } from "./config/env.js";

try {
  await connectToDatabase();
  app.listen(config.port, () => {
    console.info(`ShopNest API listening on port ${config.port}.`);
  });
} catch (error) {
  console.error("Unable to start the API:", error);
  process.exitCode = 1;
}
