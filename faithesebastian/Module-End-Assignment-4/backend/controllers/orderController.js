import mongoose from "mongoose";
import { ApiError } from "../middleware/errorMiddleware.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const orderStatuses = ["pending", "shipped", "delivered"];

function serializeOrder(order) {
  const document = typeof order.toObject === "function" ? order.toObject() : order;
  const { _id, __v, ...fields } = document;
  return { ...fields, id: String(_id) };
}

export async function createOrder(request, response) {
  const items = request.body?.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    throw new ApiError(
      400,
      "INVALID_ORDER",
      "Order items must be a non-empty array with no more than 100 entries.",
    );
  }

  const requestedItems = items.map((item) => {
    if (
      !item ||
      typeof item.productId !== "string" ||
      !mongoose.isValidObjectId(item.productId) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 1000
    ) {
      throw new ApiError(
        400,
        "INVALID_ORDER_ITEM",
        "Each item must include a valid productId and a quantity from 1 to 1000.",
      );
    }
    return { productId: item.productId, quantity: item.quantity };
  });

  const products = await Product.find({
    _id: { $in: requestedItems.map(({ productId }) => productId) },
  }).lean();
  const productsById = new Map(products.map((product) => [String(product._id), product]));

  const orderItems = requestedItems.map(({ productId, quantity }) => {
    const product = productsById.get(productId);
    if (!product) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", `Product ${productId} was not found.`);
    }
    return {
      productId: product._id,
      name: product.name,
      quantity,
      price: product.price,
    };
  });

  const totalAmount = Math.round(
    orderItems.reduce((total, item) => total + item.price * item.quantity, 0) * 100,
  ) / 100;
  const order = await Order.create({
    userId: request.user.id,
    items: orderItems,
    totalAmount,
  });

  await order.populate("userId", "name email");
  response.status(201).json(serializeOrder(order));
}

export async function getMyOrders(request, response) {
  const orders = await Order.find({ userId: request.user.id })
    .populate("userId", "name email")
    .sort({ createdAt: -1 })
    .lean();
  response.json(orders.map(serializeOrder));
}

export async function updateOrderStatus(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw new ApiError(400, "INVALID_ID", "Invalid order ID.");
  }

  const { status } = request.body || {};
  if (!orderStatuses.includes(status)) {
    throw new ApiError(
      400,
      "INVALID_STATUS",
      `status must be one of: ${orderStatuses.join(", ")}.`,
    );
  }

  const order = await Order.findByIdAndUpdate(
    request.params.id,
    { $set: { status } },
    { new: true, runValidators: true },
  )
    .populate("userId", "name email")
    .lean();

  if (!order) {
    throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
  }
  response.json(serializeOrder(order));
}
