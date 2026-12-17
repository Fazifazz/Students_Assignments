import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/db.js";
import Product from "../models/Product.js";

async function seedProducts() {
  try {
    const catalogUrl = new URL("../../products.json", import.meta.url);
    const catalog = JSON.parse(await readFile(catalogUrl, "utf8"));

    if (!Array.isArray(catalog) || catalog.some((product) => product.id == null)) {
      throw new Error("products.json must contain products with an id.");
    }

    await connectToDatabase();

    const operations = catalog.map(({ id, ...product }) => ({
      updateOne: {
        filter: { catalogId: String(id) },
        update: { $set: { ...product, catalogId: String(id) } },
        upsert: true,
      },
    }));

    const result = await Product.bulkWrite(operations);
    console.info(
      `Catalog seeded: ${result.upsertedCount} added, ${result.modifiedCount} updated.`,
    );
  } catch (error) {
    console.error("Unable to seed product catalog:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await seedProducts();
