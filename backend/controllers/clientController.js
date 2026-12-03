import mongoose from "mongoose";
import Client from "../models/clientModel.js";
import Invoice from "../models/invoiceModel.js";

export async function getClients(req, res) {
  try {
    const userId = req.userId;
    const q = { owner: userId };

    if (req.query.search && String(req.query.search).trim()) {
      const s = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      q.$or = [
        { name: { $regex: s, $options: "i" } },
        { company: { $regex: s, $options: "i" } },
        { email: { $regex: s, $options: "i" } },
        { phone: { $regex: s, $options: "i" } },
      ];
    }

    const [clients, invoices] = await Promise.all([
      Client.find(q).sort({ createdAt: -1 }).lean(),
      Invoice.find({ owner: userId })
        .select("client total status invoiceNumber issueDate dueDate currency")
        .lean(),
    ]);

    const enriched = clients.map((c) => {
      const emailLower = (c.email || "").trim().toLowerCase();
      const nameLower = (c.name || "").trim().toLowerCase();
      const matched = invoices.filter((inv) => {
        const invEmail = (inv.client?.email || "").trim().toLowerCase();
        const invName = (inv.client?.name || "").trim().toLowerCase();
        if (emailLower && invEmail && emailLower === invEmail) return true;
        if (nameLower && invName && nameLower === invName) return true;
        return false;
      });
      const totalBilled = matched.reduce((sum, inv) => sum + Number(inv.total || 0), 0);
      return {
        ...c,
        invoiceCount: matched.length,
        totalBilled: Math.round((totalBilled + Number.EPSILON) * 100) / 100,
      };
    });

    return res.status(200).json({ success: true, data: enriched });
  } catch (err) {
    console.error("getClients error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function getClientInvoices(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid client ID" });
    }
    const client = await Client.findOne({ _id: id, owner: userId }).lean();
    if (!client) {
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    const orClauses = [];
    if (client.email && client.email.trim()) {
      orClauses.push({ "client.email": new RegExp(`^${client.email.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
    }
    if (client.name && client.name.trim()) {
      orClauses.push({ "client.name": new RegExp(`^${client.name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
    }

    const invoices = orClauses.length
      ? await Invoice.find({ owner: userId, $or: orClauses }).sort({ createdAt: -1 }).lean()
      : [];

    return res.status(200).json({ success: true, data: { client, invoices } });
  } catch (err) {
    console.error("getClientInvoices error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function createClient(req, res) {
  try {
    const userId = req.userId;
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) {
      return res.status(400).json({ success: false, message: "Client name is required" });
    }

    const created = await Client.create({
      owner: userId,
      name: String(body.name).trim(),
      company: body.company ? String(body.company).trim() : "",
      email: body.email ? String(body.email).trim().toLowerCase() : "",
      phone: body.phone ? String(body.phone).trim() : "",
      address: body.address ? String(body.address).trim() : "",
      notes: body.notes ? String(body.notes).trim() : "",
    });

    return res.status(201).json({ success: true, data: created, message: "Client created" });
  } catch (err) {
    console.error("createClient error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function updateClient(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid client ID" });
    }

    const body = req.body || {};
    const update = {};
    if (body.name !== undefined) {
      if (!String(body.name).trim()) {
        return res.status(400).json({ success: false, message: "Client name cannot be empty" });
      }
      update.name = String(body.name).trim();
    }
    if (body.company !== undefined) update.company = String(body.company).trim();
    if (body.email !== undefined) update.email = String(body.email).trim().toLowerCase();
    if (body.phone !== undefined) update.phone = String(body.phone).trim();
    if (body.address !== undefined) update.address = String(body.address).trim();
    if (body.notes !== undefined) update.notes = String(body.notes).trim();

    const updated = await Client.findOneAndUpdate(
      { _id: id, owner: userId },
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    return res.status(200).json({ success: true, data: updated, message: "Client updated" });
  } catch (err) {
    console.error("updateClient error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function deleteClient(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid client ID" });
    }

    const deleted = await Client.findOneAndDelete({ _id: id, owner: userId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    return res.status(200).json({ success: true, message: "Client deleted" });
  } catch (err) {
    console.error("deleteClient error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}
