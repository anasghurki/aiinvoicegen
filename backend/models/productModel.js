import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    owner: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    unitPrice: { type: Number, required: true, default: 0, min: 0 },
    taxPercent: { type: Number, default: 0, min: 0 },
    sku: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

productSchema.index({ owner: 1, name: 1 });

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);
export default Product;
