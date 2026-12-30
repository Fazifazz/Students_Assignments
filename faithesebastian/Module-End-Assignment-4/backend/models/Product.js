import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    name: String,
    author: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    date: String,
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    catalogId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    stockQuantity: { type: Number, min: 0 },
    rating: { type: Number, min: 0, max: 5 },
    imageUrl: String,
    images: [String],
    description: String,
    highlights: [String],
    brand: String,
    availability: mongoose.Schema.Types.Mixed,
    inStock: Boolean,
    specifications: mongoose.Schema.Types.Mixed,
    reviews: [reviewSchema],
  },
  { timestamps: true },
);

export default mongoose.model("Product", productSchema);
