import mongoose from "mongoose";
import { MAX_QUANTITY, ORDER_STATUSES } from "../config/constants.js";

// Each line is a snapshot of the product at the time of purchase, so later
// price changes or deletions never alter an existing order.
const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: { type: String, required: [true, "Item name is required"], trim: true },
    quantity: {
      type: Number,
      required: [true, "Item quantity is required"],
      min: [1, "Quantity must be at least 1"],
      max: [MAX_QUANTITY, `Quantity cannot exceed ${MAX_QUANTITY}`],
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
    },
    price: { type: Number, required: [true, "Item price is required"], min: [0, "Price cannot be negative"] },
    imageUrl: { type: String, trim: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Order must belong to a user"],
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "An order must contain at least one item",
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: [true, "Total amount is required"], min: 0 },
    status: {
      type: String,
      enum: { values: ORDER_STATUSES, message: `Status must be one of: ${ORDER_STATUSES.join(", ")}` },
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
  }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
