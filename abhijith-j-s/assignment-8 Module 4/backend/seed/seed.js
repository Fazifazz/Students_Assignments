/**
 * Seed the database with the original ShopNest catalogue and (optionally) an admin account.
 *
 *   npm run seed         -> inserts products only if the collection is empty; creates/promotes the admin
 *   npm run seed:reset   -> deletes ALL products first, then re-inserts the catalogue
 *
 * The admin account comes from ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD in .env.
 * This is the only way to create an admin — public registration always creates normal users.
 */
import { readFile } from "node:fs/promises";
import config, { validateEnv } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { ROLES } from "../config/constants.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

validateEnv();

const reset = process.argv.includes("--reset");

async function seedProducts() {
  if (reset) {
    const { deletedCount } = await Product.deleteMany({});
    console.log(`🗑️  Removed ${deletedCount} existing products`);
  }

  const existing = await Product.countDocuments();
  if (existing > 0) {
    console.log(`ℹ️  ${existing} products already exist — skipping product seed (use "npm run seed:reset" to replace them)`);
    return;
  }

  const raw = JSON.parse(await readFile(new URL("./products.json", import.meta.url), "utf8"));
  // The old static file used string slugs as ids; MongoDB generates real ObjectIds instead.
  const products = raw.map(({ id: _slug, ...product }) => product);
  const inserted = await Product.insertMany(products);
  console.log(`✅ Inserted ${inserted.length} products`);
}

async function seedAdmin() {
  const name = process.env.ADMIN_NAME?.trim() || "ShopNest Admin";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("ℹ️  ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin account");
    return;
  }

  const user = await User.findOne({ email });
  if (user) {
    if (user.role !== ROLES.ADMIN) {
      user.role = ROLES.ADMIN;
      await user.save();
      console.log(`✅ Promoted existing user ${email} to admin`);
    } else {
      console.log(`ℹ️  Admin ${email} already exists`);
    }
    return;
  }

  await User.create({ name, email, password, role: ROLES.ADMIN });
  console.log(`✅ Created admin account ${email}`);
}

try {
  await connectDB(config.mongoUri);
  await seedProducts();
  await seedAdmin();
  console.log("🌱 Seeding complete");
} catch (err) {
  console.error("❌ Seeding failed:", err.message);
  if (err.errors) Object.values(err.errors).forEach((e) => console.error(`   - ${e.path}: ${e.message}`));
  process.exitCode = 1;
} finally {
  await disconnectDB().catch(() => {});
}
