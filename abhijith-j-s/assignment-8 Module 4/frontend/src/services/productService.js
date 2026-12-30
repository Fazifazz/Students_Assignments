import api, { isRequestCanceled as isCanceled } from "./api.js";
import { CATEGORIES } from "../config.js";

/**
 * Product API service.
 *
 * Contract (ShopNest backend):
 *   GET {VITE_API_BASE_URL}{VITE_PRODUCTS_ENDPOINT}     (default endpoint: /api/products)
 *   -> 200 { success, count, products: [ ... ] }   (a plain array is also accepted)
 *   Product: { id, _id, name, category, price, originalPrice, rating, imageUrl,
 *              description?, badge? }
 */
const PRODUCTS_ENDPOINT = import.meta.env.VITE_PRODUCTS_ENDPOINT || "/api/products";

const productId = (p) => p?.id ?? p?._id;

const isValidProduct = (p) =>
  p &&
  productId(p) !== undefined &&
  productId(p) !== null &&
  typeof p.name === "string" &&
  p.name.trim() !== "" &&
  CATEGORIES.includes(p.category) &&
  Number.isFinite(p.price) &&
  Number.isFinite(p.rating) &&
  typeof p.imageUrl === "string";

export const isRequestCanceled = isCanceled;

export async function fetchProducts(signal) {
  const { data } = await api.get(PRODUCTS_ENDPOINT, { signal });

  if (typeof data === "string") {
    // An HTML page came back — usually VITE_API_BASE_URL is missing in the build.
    throw new Error("The product service returned HTML instead of JSON. Is VITE_API_BASE_URL set?");
  }

  const list = Array.isArray(data) ? data : data?.products;
  if (!Array.isArray(list)) {
    throw new Error("The product service returned an unexpected response.");
  }

  const products = list.filter(isValidProduct).map((p) => ({
    ...p,
    id: String(productId(p)),
    originalPrice: Number.isFinite(p.originalPrice) ? p.originalPrice : p.price,
  }));

  if (products.length === 0) {
    throw new Error("No valid products were found in the catalog.");
  }
  return products;
}
