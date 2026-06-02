const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    value: { type: String, required: true },
    additionalPrice: { type: Number, default: 0 },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    images: [{ type: String }],
    variants: [variantSchema],
    // Flexible attributes per category (schema design pattern)
    // e.g. { ram: '16GB', storage: '512GB' } for laptops
    // e.g. { fabric: 'silk', weavePattern: 'traditional' } for textiles
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    tags: [{ type: String }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Text index for full-text search (covers 3.5.3)
productSchema.index({ name: "text", description: "text", tags: "text" });
// Compound index for category + price filtering (covers 3.5.4)
productSchema.index({ category: 1, price: 1 });
// Single field index for seller queries
productSchema.index({ seller: 1 });

module.exports = mongoose.model("Product", productSchema);
