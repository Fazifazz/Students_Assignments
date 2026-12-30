import mongoose from "mongoose";
import { connectToDatabase } from "../config/db.js";
import User from "../models/User.js";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error("Usage: npm run promote-admin -- user@example.com");
  process.exitCode = 1;
} else {
  try {
    await connectToDatabase();
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { role: "admin" } },
      { new: true, runValidators: true },
    ).select("_id email role");

    if (!user) {
      throw new Error(`No user found with email ${email}. Register the user first.`);
    }

    console.info(`Admin role granted to ${user.email}.`);
  } catch (error) {
    console.error("Unable to grant admin role:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
