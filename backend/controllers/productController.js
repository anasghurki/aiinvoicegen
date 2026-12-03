import mongoose from "mongoose";
import Product from "../models/productModel.js";

function sanitizeNumber(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export async function getProducts(req, res) {
  try {
    const userId = req.userId;
    const q = { owner: userId };

    if (req.query.search && String(req.query.search).trim()) {
      const s = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      q.$or = [
        { name: { $regex: s, $options: "i" } },
        { description: { $regex: s, $options: "i" } },
        { sku: { $regex: s, $options: "i" } },
      ];
    }

    const products = await Product.find(q).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: products });
  } catch (err) {
    console.error("getProducts error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function createProduct(req, res) {
  try {
    const userId = req.userId;
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) {
      return res.status(400).json({ success: false, message: "Product/service name is required" });
    }

    const created = await Product.create({
      owner: userId,
      name: String(body.name).trim(),
      description: body.description ? String(body.description).trim() : "",
      unitPrice: sanitizeNumber(body.unitPrice, 0),
      taxPercent: sanitizeNumber(body.taxPercent, 0),
      sku: body.sku ? String(body.sku).trim() : "",
    });

    return res.status(201).json({ success: true, data: created, message: "Product created" });
  } catch (err) {
    console.error("createProduct error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function updateProduct(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const body = req.body || {};
    const update = {};
    if (body.name !== undefined) {
      if (!String(body.name).trim()) {
        return res.status(400).json({ success: false, message: "Product name cannot be empty" });
      }
      update.name = String(body.name).trim();
    }
    if (body.description !== undefined) update.description = String(body.description).trim();
    if (body.unitPrice !== undefined) update.unitPrice = sanitizeNumber(body.unitPrice, 0);
    if (body.taxPercent !== undefined) update.taxPercent = sanitizeNumber(body.taxPercent, 0);
    if (body.sku !== undefined) update.sku = String(body.sku).trim();

    const updated = await Product.findOneAndUpdate(
      { _id: id, owner: userId },
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({ success: true, data: updated, message: "Product updated" });
  } catch (err) {
    console.error("updateProduct error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function deleteProduct(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const deleted = await Product.findOneAndDelete({ _id: id, owner: userId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({ success: true, message: "Product deleted" });
  } catch (err) {
    console.error("deleteProduct error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}
