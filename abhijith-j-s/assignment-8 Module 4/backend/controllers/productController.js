import { CATEGORIES } from "../config/constants.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import { PRODUCT_FIELDS } from "../validators/productValidators.js";

// Copy only known product fields from the request body (prevents mass assignment
// of _id, timestamps, etc.).
const pickProductFields = (body) =>
  Object.fromEntries(PRODUCT_FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));

/**
 * GET /api/products  (public)
 * Optional query: ?category=Electronics  (case-insensitive, "all" = no filter)
 *                 ?maxPrice=100          (price <= maxPrice)
 */
export async function getProducts(req, res) {
  const { category, maxPrice } = req.query;
  const filter = {};

  if (category && category.trim().toLowerCase() !== "all") {
    filter.category = CATEGORIES.find((c) => c.toLowerCase() === category.trim().toLowerCase());
  }
  if (maxPrice) {
    filter.price = { $lte: Number(maxPrice) };
  }

  // Oldest first keeps the original catalogue order ("featured") used by the storefront.
  const products = await Product.find(filter).sort({ createdAt: 1, _id: 1 });

  res.json({
    success: true,
    count: products.length,
    filters: { category: filter.category ?? null, maxPrice: maxPrice ? Number(maxPrice) : null },
    products,
  });
}

/** GET /api/products/:id  (public) */
export async function getProductById(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, product });
}

/** POST /api/products  (admin) */
export async function createProduct(req, res) {
  const product = await Product.create(pickProductFields(req.body));
  res.status(201).json({ success: true, message: "Product created", product });
}

/** PUT /api/products/:id  (admin) — partial update; only the fields sent are changed. */
export async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");

  product.set(pickProductFields(req.body));
  await product.save(); // runs schema validation, including originalPrice >= price

  res.json({ success: true, message: "Product updated", product });
}

/** DELETE /api/products/:id  (admin) */
export async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, message: "Product deleted", product: { id: product.id, name: product.name } });
}
