import mongoose from "mongoose";

// Only fields defined in a schema may be used in query filters.
mongoose.set("strictQuery", true);

let listenersAttached = false;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;
  const { connection } = mongoose;
  connection.on("disconnected", () => console.warn("⚠️  MongoDB disconnected"));
  connection.on("reconnected", () => console.log("🔄 MongoDB reconnected"));
  connection.on("error", (err) => console.error("❌ MongoDB error:", err.message));
}

/**
 * Connect to MongoDB (Atlas or local). Resolves once the connection is ready
 * and rejects if the server cannot be reached, so the caller can refuse to start.
 */
export async function connectDB(uri) {
  attachConnectionListeners();
  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDB() {
  await mongoose.connection.close();
}

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];
export const getDbState = () => STATES[mongoose.connection.readyState] || "unknown";
