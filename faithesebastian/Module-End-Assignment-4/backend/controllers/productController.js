import mongoose from "mongoose";
import { ApiError } from "../middleware/errorMiddleware.js";
import Product from "../models/Product.js";

function serializeProduct(product) {
  const document = typeof product.toObject === "function"
    ? product.toObject()
    : product;
  const { _id, __v, catalogId, ...fields } = document;
  return { ...fields, id: String(_id) };
}

function getProductInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "INVALID_BODY", "Request body must be a product object.");
  }

  const {
    id,
    _id,
    __v,
    catalogId,
    createdAt,
    updatedAt,
    ...product
  } = body;

  if (Object.keys(product).length === 0) {
    throw new ApiError(400, "INVALID_BODY", "Request body must include product fields.");
  }

  return product;
}

function validateProductId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "INVALID_ID", "Invalid product ID.");
  }
}

export async function getProducts(request, response) {
  const filters = {};
  const { category, maxPrice } = request.query;

  if (category !== undefined) {
    if (typeof category !== "string" || !category.trim()) {
      throw new ApiError(400, "INVALID_FILTER", "category must be a non-empty string.");
    }
    filters.category = category.trim();
  }

  if (maxPrice !== undefined) {
    const price = Number(maxPrice);
    if (
      typeof maxPrice !== "string" ||
      !maxPrice.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      throw new ApiError(
        400,
        "INVALID_FILTER",
        "maxPrice must be a non-negative number.",
      );
    }
    filters.price = { $lte: price };
  }

  const products = await Product.find(filters).select("-__v").lean();
  response.json(products.map(serializeProduct));
}

export async function getProductById(request, response) {
  validateProductId(request.params.id);

  const product = await Product.findById(request.params.id).lean();
  if (!product) {
    throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }
  response.json(serializeProduct(product));
}

export async function createProduct(request, response) {
  const productInput = getProductInput(request.body);
  const product = await Product.create(productInput);
  response.status(201).json(serializeProduct(product));
}

export async function updateProduct(request, response) {
  validateProductId(request.params.id);

  const productInput = getProductInput(request.body);

  const product = await Product.findByIdAndUpdate(
    request.params.id,
    { $set: productInput },
    { new: true, runValidators: true },
  ).lean();

  if (!product) {
    throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }
  response.json(serializeProduct(product));
}

export async function deleteProduct(request, response) {
  validateProductId(request.params.id);

  const product = await Product.findByIdAndDelete(request.params.id);
  if (!product) {
    throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }
  response.status(204).end();
}
