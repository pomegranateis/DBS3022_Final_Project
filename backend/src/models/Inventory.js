const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
    },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    reserved: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    lastRestocked: { type: Date },
  },
  { timestamps: true },
);

// Virtual for available quantity
inventorySchema.virtual("available").get(function () {
  return this.quantity - this.reserved;
});

// Index for low stock alerts
inventorySchema.index({ quantity: 1 });

module.exports = mongoose.model("Inventory", inventorySchema);
