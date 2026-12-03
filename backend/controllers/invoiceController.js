import mongoose from "mongoose";
import Invoice from "../models/invoiceModel.js";
import path from "path";

const API_BASE = process.env.API_BASE || "http://localhost:4000";
const VALID_STATUSES = ["draft", "unpaid", "paid", "overdue"];
const VALID_TEMPLATES = [
  "minimalist",
  "modern",
  "corporate",
  "creative",
  "elegant",
  "freelancer",
  "agency",
  "luxury",
  "bold",
  "classic",
  "minimal",
  "professional",
];

function round2(n) {
  return Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
}

function sanitizeNonNegative(val, fallback = 0) {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

function computeTotals(items = [], options = {}) {
  const safe = Array.isArray(items) ? items.filter(Boolean) : [];
  const taxPercent = sanitizeNonNegative(options.taxPercent ?? 0, 0);
  const discountType = options.discountType === "fixed" ? "fixed" : "percent";
  const discountValue = sanitizeNonNegative(options.discountValue ?? 0, 0);
  const shipping = sanitizeNonNegative(options.shipping ?? 0, 0);
  const amountPaid = sanitizeNonNegative(options.amountPaid ?? 0, 0);

  let subtotal = 0;
  let itemTaxTotal = 0;

  for (const item of safe) {
    const qty = sanitizeNonNegative(item.qty ?? 1, 1);
    const unitPrice = sanitizeNonNegative(item.unitPrice ?? 0, 0);
    const itemDiscountPct = Math.min(100, sanitizeNonNegative(item.discount ?? 0, 0));
    const itemTaxPct = sanitizeNonNegative(item.taxPercent ?? 0, 0);

    const lineGross = qty * unitPrice;
    const lineAfterDiscount = lineGross - (lineGross * itemDiscountPct) / 100;
    subtotal += lineAfterDiscount;
    if (itemTaxPct > 0) {
      itemTaxTotal += (lineAfterDiscount * itemTaxPct) / 100;
    }
  }

  subtotal = round2(subtotal);

  let discountAmount = 0;
  if (discountType === "fixed") {
    discountAmount = Math.min(subtotal, discountValue);
  } else {
    discountAmount = (subtotal * Math.min(100, discountValue)) / 100;
  }
  discountAmount = round2(discountAmount);

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const invoiceLevelTax = (taxableBase * taxPercent) / 100;
  const tax = round2(invoiceLevelTax + itemTaxTotal);

  const total = round2(Math.max(0, taxableBase + tax + shipping));
  const balanceDue = round2(Math.max(0, total - amountPaid));

  return {
    subtotal,
    discountAmount,
    tax,
    shipping: round2(shipping),
    total,
    amountPaid: round2(amountPaid),
    balanceDue,
  };
}

function parseItemField(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  }
  return [];
}

function isObjectIdString(val) {
  return typeof val === "string" && /^[0-9a-fA-F]{24}$/.test(val);
}

function uploadedFilesToUrls(req) {
  const urls = {};
  if (!req.files) return urls;
  const mapping = {
    logoName: "logoDataUrl",
    stampName: "stampDataUrl",
    signatureNameMeta: "signatureDataUrl",
    logo: "logoDataUrl",
    stamp: "stampDataUrl",
    signature: "signatureDataUrl",
  };
  Object.keys(mapping).forEach((field) => {
    const arr = req.files[field];
    if (Array.isArray(arr) && arr[0]) {
      const filename =
        arr[0].filename || (arr[0].path && path.basename(arr[0].path));
      if (filename) {
        urls[mapping[field]] = `${API_BASE}/uploads/${filename}`;
      }
    }
  });
  return urls;
}

function sanitizeItems(rawItems) {
  const items = Array.isArray(rawItems) ? rawItems : [];
  return items
    .map((item, index) => {
      const name = typeof item?.name === "string" ? item.name.trim() : "";
      const description =
        typeof item?.description === "string" ? item.description.trim() : "";
      const qty = Number(item?.qty ?? 1);
      const unitPrice = Number(item?.unitPrice ?? 0);
      const discount = Number(item?.discount ?? 0);
      const taxPercent = Number(item?.taxPercent ?? 0);
      return {
        id: item?.id ? String(item.id) : String(index + 1),
        name,
        description: description || name,
        qty: Number.isFinite(qty) && qty > 0 ? qty : 1,
        unitPrice: Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0,
        discount:
          Number.isFinite(discount) && discount >= 0
            ? Math.min(100, discount)
            : 0,
        taxPercent:
          Number.isFinite(taxPercent) && taxPercent >= 0 ? taxPercent : 0,
      };
    })
    .filter((item) => item.name.length > 0 || item.description.length > 0);
}

function normalizeClient(clientValue) {
  if (typeof clientValue === "string" && clientValue.trim()) {
    return {
      name: clientValue.trim(),
      company: "",
      email: "",
      address: "",
      phone: "",
    };
  }
  if (clientValue && typeof clientValue === "object") {
    return {
      name: clientValue.name ? String(clientValue.name).trim() : "",
      company: clientValue.company ? String(clientValue.company).trim() : "",
      email: clientValue.email ? String(clientValue.email).trim() : "",
      address: clientValue.address ? String(clientValue.address).trim() : "",
      phone: clientValue.phone ? String(clientValue.phone).trim() : "",
    };
  }
  return { name: "", company: "", email: "", address: "", phone: "" };
}

async function generateUniqueInvoiceNumber(owner, attempts = 8) {
  for (let i = 0; i < attempts; i++) {
    const ts = Date.now().toString();
    const suffix = Math.floor(Math.random() * 900000)
      .toString()
      .padStart(6, "0");
    const candidate = `INV-${ts.slice(-6)}-${suffix}`;
    const exists = await Invoice.exists({ owner, invoiceNumber: candidate });
    if (!exists) return candidate;
    await new Promise((resolve) => setTimeout(resolve, 2));
  }
  return new mongoose.Types.ObjectId().toString();
}

// CREATE
export async function createInvoice(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const body = req.body || {};
    const parsedItems = Array.isArray(body.items)
      ? body.items
      : parseItemField(body.items);
    const items = sanitizeItems(parsedItems);

    if (!items.length) {
      return res.status(400).json({
        success: false,
        message: "At least one invoice item with a name or description is required.",
      });
    }

    const taxPercent = sanitizeNonNegative(
      body.taxPercent ?? body.tax ?? body.defaultTaxPercent ?? 0
    );
    const discountType = body.discountType === "fixed" ? "fixed" : "percent";
    const discountValue = sanitizeNonNegative(body.discountValue ?? 0);
    const shipping = sanitizeNonNegative(body.shipping ?? 0);
    const amountPaid = sanitizeNonNegative(body.amountPaid ?? 0);

    const totals = computeTotals(items, {
      taxPercent,
      discountType,
      discountValue,
      shipping,
      amountPaid,
    });
    const fileUrls = uploadedFilesToUrls(req);

    const invoiceNumberProvided =
      typeof body.invoiceNumber === "string" && body.invoiceNumber.trim()
        ? String(body.invoiceNumber).trim()
        : null;

    if (invoiceNumberProvided) {
      const duplicate = await Invoice.exists({
        owner: userId,
        invoiceNumber: invoiceNumberProvided,
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Invoice number already exists",
        });
      }
    }

    const invoiceNumber =
      invoiceNumberProvided || (await generateUniqueInvoiceNumber(userId));
    const statusRaw = body.status ? String(body.status).toLowerCase() : "draft";
    const status = VALID_STATUSES.includes(statusRaw) ? statusRaw : "draft";
    const templateRaw = body.template ? String(body.template).toLowerCase() : "modern";
    const template = VALID_TEMPLATES.includes(templateRaw) ? templateRaw : "modern";

    const doc = new Invoice({
      _id: new mongoose.Types.ObjectId(),
      owner: userId,
      invoiceNumber,
      issueDate: body.issueDate || new Date().toISOString().slice(0, 10),
      dueDate: body.dueDate || "",
      paymentTerms: body.paymentTerms || "",
      poNumber: body.poNumber || "",
      template,
      fromBusinessName: body.fromBusinessName || "",
      fromEmail: body.fromEmail || "",
      fromAddress: body.fromAddress || "",
      fromPhone: body.fromPhone || "",
      fromWebsite: body.fromWebsite || "",
      fromTaxId: body.fromTaxId || body.fromGst || "",
      client: normalizeClient(body.client),
      items,
      subtotal: totals.subtotal,
      discountType,
      discountValue,
      discountAmount: totals.discountAmount,
      taxPercent,
      tax: totals.tax,
      shipping: totals.shipping,
      total: totals.total,
      amountPaid: status === "paid" && amountPaid === 0 ? totals.total : totals.amountPaid,
      balanceDue: status === "paid" && amountPaid === 0 ? 0 : totals.balanceDue,
      currency: body.currency ? String(body.currency).toUpperCase() : "USD",
      status,
      logoDataUrl: fileUrls.logoDataUrl || body.logoDataUrl || body.logo || null,
      stampDataUrl: fileUrls.stampDataUrl || body.stampDataUrl || body.stamp || null,
      signatureDataUrl:
        fileUrls.signatureDataUrl || body.signatureDataUrl || body.signature || null,
      signatureName: body.signatureName || "",
      signatureTitle: body.signatureTitle || "",
      notes: body.notes || body.aiSource || "",
    });

    let saved = null;
    let attempts = 0;
    while (attempts < 6) {
      try {
        saved = await doc.save();
        break;
      } catch (err) {
        if (err && err.code === 11000 && err.keyPattern && err.keyPattern.invoiceNumber) {
          attempts++;
          doc.invoiceNumber = await generateUniqueInvoiceNumber(userId);
          continue;
        }
        throw err;
      }
    }

    if (!saved) {
      return res.status(500).json({ success: false, message: "Failed to create invoice" });
    }

    return res.status(201).json({
      success: true,
      message: "Invoice created",
      data: saved,
    });
  } catch (err) {
    console.error("createInvoice error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      detail: err?.message || String(err),
    });
  }
}

// GET ALL
export async function getInvoices(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const q = { owner: userId };
    if (req.query.status) q.status = String(req.query.status).toLowerCase();
    if (req.query.invoiceNumber) q.invoiceNumber = req.query.invoiceNumber;

    if (req.query.search) {
      const search = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      q.$or = [
        { fromEmail: { $regex: search, $options: "i" } },
        { "client.email": { $regex: search, $options: "i" } },
        { "client.name": { $regex: search, $options: "i" } },
        { "client.company": { $regex: search, $options: "i" } },
        { invoiceNumber: { $regex: search, $options: "i" } },
      ];
    }

    const invoices = await Invoice.find(q).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: invoices });
  } catch (err) {
    console.error("GETINVOICE ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
}

// GET BY ID
export async function getInvoiceById(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const { id } = req.params;
    let inv;
    if (isObjectIdString(id)) inv = await Invoice.findById(id);
    else inv = await Invoice.findOne({ invoiceNumber: id, owner: userId });

    if (!inv) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    if (inv.owner && String(inv.owner) !== String(userId)) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    return res.status(200).json({ success: true, data: inv });
  } catch (err) {
    console.error("GETINVOICEBYID ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
}

// UPDATE
export async function updateInvoice(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const { id } = req.params;
    const body = req.body || {};

    const query = isObjectIdString(id)
      ? { _id: id, owner: userId }
      : { invoiceNumber: id, owner: userId };

    const existing = await Invoice.findOne(query);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    if (body.invoiceNumber && String(body.invoiceNumber).trim() !== existing.invoiceNumber) {
      const conflict = await Invoice.findOne({
        owner: userId,
        invoiceNumber: String(body.invoiceNumber).trim(),
      });
      if (conflict && String(conflict._id) !== String(existing._id)) {
        return res.status(409).json({
          success: false,
          message: "Invoice number already exists",
        });
      }
    }

    const parsedItems =
      body.items !== undefined
        ? Array.isArray(body.items)
          ? body.items
          : parseItemField(body.items)
        : existing.items;

    const items = sanitizeItems(parsedItems);
    if (!items.length) {
      return res.status(400).json({
        success: false,
        message: "At least one invoice item with a name or description is required.",
      });
    }

    const taxPercent = sanitizeNonNegative(
      body.taxPercent ?? body.tax ?? body.defaultTaxPercent ?? existing.taxPercent ?? 0
    );
    const discountType =
      body.discountType !== undefined
        ? body.discountType === "fixed"
          ? "fixed"
          : "percent"
        : existing.discountType || "percent";
    const discountValue = sanitizeNonNegative(
      body.discountValue ?? existing.discountValue ?? 0
    );
    const shipping = sanitizeNonNegative(body.shipping ?? existing.shipping ?? 0);
    const amountPaid = sanitizeNonNegative(
      body.amountPaid ?? existing.amountPaid ?? 0
    );

    const totals = computeTotals(items, {
      taxPercent,
      discountType,
      discountValue,
      shipping,
      amountPaid,
    });
    const fileUrls = uploadedFilesToUrls(req);

    const statusRaw = body.status
      ? String(body.status).toLowerCase()
      : existing.status;
    const status = VALID_STATUSES.includes(statusRaw) ? statusRaw : existing.status;

    const templateRaw = body.template
      ? String(body.template).toLowerCase()
      : existing.template || "modern";
    const template = VALID_TEMPLATES.includes(templateRaw)
      ? templateRaw
      : existing.template || "modern";

    const update = {
      invoiceNumber: body.invoiceNumber
        ? String(body.invoiceNumber).trim()
        : existing.invoiceNumber,
      issueDate: body.issueDate ?? existing.issueDate,
      dueDate: body.dueDate ?? existing.dueDate,
      paymentTerms: body.paymentTerms ?? existing.paymentTerms,
      poNumber: body.poNumber ?? existing.poNumber,
      template,
      fromBusinessName: body.fromBusinessName ?? existing.fromBusinessName,
      fromEmail: body.fromEmail ?? existing.fromEmail,
      fromAddress: body.fromAddress ?? existing.fromAddress,
      fromPhone: body.fromPhone ?? existing.fromPhone,
      fromWebsite: body.fromWebsite ?? existing.fromWebsite,
      fromTaxId: body.fromTaxId ?? body.fromGst ?? existing.fromTaxId,
      client: body.client !== undefined ? normalizeClient(body.client) : existing.client,
      items,
      subtotal: totals.subtotal,
      discountType,
      discountValue,
      discountAmount: totals.discountAmount,
      taxPercent,
      tax: totals.tax,
      shipping: totals.shipping,
      total: totals.total,
      amountPaid: totals.amountPaid,
      balanceDue: totals.balanceDue,
      currency: body.currency ? String(body.currency).toUpperCase() : existing.currency,
      status,
      logoDataUrl:
        fileUrls.logoDataUrl ?? body.logoDataUrl ?? body.logo ?? existing.logoDataUrl,
      stampDataUrl:
        fileUrls.stampDataUrl ?? body.stampDataUrl ?? body.stamp ?? existing.stampDataUrl,
      signatureDataUrl:
        fileUrls.signatureDataUrl ??
        body.signatureDataUrl ??
        body.signature ??
        existing.signatureDataUrl,
      signatureName: body.signatureName ?? existing.signatureName,
      signatureTitle: body.signatureTitle ?? existing.signatureTitle,
      notes: body.notes ?? body.aiSource ?? existing.notes,
    };

    const updated = await Invoice.findByIdAndUpdate(
      existing._id,
      { $set: update },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Invoice updated",
      data: updated,
    });
  } catch (err) {
    console.error("updateInvoice error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      detail: err?.message || String(err),
    });
  }
}

// PATCH STATUS (Mark Paid / Unpaid / Overdue / Draft)
export async function updateInvoiceStatus(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const rawStatus = String(req.body?.status || "").toLowerCase();
    if (!VALID_STATUSES.includes(rawStatus)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const query = isObjectIdString(id)
      ? { _id: id, owner: userId }
      : { invoiceNumber: id, owner: userId };

    const existing = await Invoice.findOne(query);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    const update = { status: rawStatus };
    if (rawStatus === "paid") {
      update.amountPaid = existing.total || 0;
      update.balanceDue = 0;
    } else if (rawStatus === "unpaid" || rawStatus === "overdue") {
      update.amountPaid = 0;
      update.balanceDue = existing.total || 0;
    }

    const updated = await Invoice.findByIdAndUpdate(
      existing._id,
      { $set: update },
      { new: true }
    );

    return res.status(200).json({ success: true, data: updated, message: "Status updated" });
  } catch (err) {
    console.error("updateInvoiceStatus error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// DUPLICATE INVOICE
export async function duplicateInvoice(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const query = isObjectIdString(id)
      ? { _id: id, owner: userId }
      : { invoiceNumber: id, owner: userId };

    const existing = await Invoice.findOne(query).lean();
    if (!existing) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    const newNumber = await generateUniqueInvoiceNumber(userId);
    const { _id, createdAt, updatedAt, __v, ...rest } = existing;

    const duplicated = await Invoice.create({
      ...rest,
      _id: new mongoose.Types.ObjectId(),
      invoiceNumber: newNumber,
      issueDate: new Date().toISOString().slice(0, 10),
      status: "draft",
      amountPaid: 0,
      balanceDue: existing.total || 0,
    });

    return res.status(201).json({
      success: true,
      data: duplicated,
      message: "Invoice duplicated",
    });
  } catch (err) {
    console.error("duplicateInvoice error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// DELETE
export async function deleteInvoice(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const { id } = req.params;
    const query = isObjectIdString(id)
      ? { _id: id, owner: userId }
      : { invoiceNumber: id, owner: userId };

    const found = await Invoice.findOne(query);
    if (!found) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    await Invoice.deleteOne({ _id: found._id });
    return res.status(200).json({ success: true, message: "Invoice deleted" });
  } catch (err) {
    console.error("DELETEINVOICE ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
}
