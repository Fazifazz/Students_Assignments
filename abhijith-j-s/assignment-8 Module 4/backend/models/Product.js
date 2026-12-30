import mongoose from "mongoose";
import { CATEGORIES } from "../config/constants.js";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters"],
      maxlength: [120, "Product name cannot exceed 120 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: { values: CATEGORIES, message: `Category must be one of: ${CATEGORIES.join(", ")}` },
      index: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
      index: true,
    },
    originalPrice: {
      type: Number,
      min: [0, "Original price cannot be negative"],
    },
    rating: {
      type: Number,
      min: [0, "Rating must be between 0 and 5"],
      max: [5, "Rating must be between 0 and 5"],
      default: 0,
    },
    imageUrl: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
      match: [/^https?:\/\/\S+$/i, "Image URL must start with http:// or https://"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },
    badge: {
      type: String,
      trim: true,
      maxlength: [30, "Badge cannot exceed 30 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
    // Expose `id` (string) alongside `_id` — the React app keys products by `id`.
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        if (ret.originalPrice === undefined || ret.originalPrice === null) ret.originalPrice = ret.price;
        return ret;
      },
    },
  }
);

// originalPrice defaults to price, and can never be lower than the selling price
// (the storefront shows a "You save" badge when originalPrice > price).
productSchema.pre("validate", function checkOriginalPrice() {
  if (this.originalPrice === undefined || this.originalPrice === null) {
    this.originalPrice = this.price;
  }
  if (Number.isFinite(this.price) && Number.isFinite(this.originalPrice) && this.originalPrice < this.price) {
    this.invalidate("originalPrice", "Original price must be greater than or equal to price", this.originalPrice);
  }
});

const Product = mongoose.model("Product", productSchema);
export default Product;
