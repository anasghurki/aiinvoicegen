"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Search, Edit3, Trash2, X, Package } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, formatCurrency } from "@/lib/api";

const EMPTY_PRODUCT = {
  name: "",
  description: "",
  unitPrice: 0,
  taxPercent: 0,
  sku: "",
};

export default function ProductsPage() {
  const { getToken, isSignedIn } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) return;
      const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await apiFetch(`/api/products${q}`, { token });
      setProducts(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getToken, search]);

  useEffect(() => {
    if (!isSignedIn) return;
    const t = setTimeout(() => {
      loadProducts();
    }, 0);
    return () => clearTimeout(t);
  }, [loadProducts, isSignedIn]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || "",
      description: p.description || "",
      unitPrice: p.unitPrice ?? 0,
      taxPercent: p.taxPercent ?? 0,
      sku: p.sku || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const token = await getToken();
      const payload = {
        ...form,
        unitPrice: Number(form.unitPrice) || 0,
        taxPercent: Number(form.taxPercent) || 0,
      };
      if (editingId) {
        await apiFetch(`/api/products/${editingId}`, {
          method: "PUT",
          token,
          body: payload,
        });
      } else {
        await apiFetch("/api/products", {
          method: "POST",
          token,
          body: payload,
        });
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      alert(err?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      const token = await getToken();
      await apiFetch(`/api/products/${p._id}`, { method: "DELETE", token });
      await loadProducts();
    } catch (err) {
      alert(err?.message || "Failed to delete product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Products & Services
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Save reusable items with default pricing and tax rates for faster invoicing.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="pti-btn-primary">
          <Plus className="h-4 w-4" /> Add Product / Service
        </button>
      </div>

      <div className="pti-card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, services, or SKU..."
            className="pti-input pl-9"
          />
        </div>
      </div>

      <div className="pti-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                <th className="px-5 py-3">Name & Description</th>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3 text-right">Unit Price</th>
                <th className="px-5 py-3 text-right">Default Tax</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Package className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                      No products or services yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Add your services once and insert them into any invoice with one click.
                    </p>
                    <button type="button" onClick={openCreate} className="pti-btn-primary mt-4">
                      Add First Product
                    </button>
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr
                    key={p._id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">{p.name}</div>
                      {p.description && (
                        <div className="text-xs text-slate-500">{p.description}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {p.sku || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(p.unitPrice || 0, "USD")}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">
                      {Number(p.taxPercent || 0)}%
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          title="Edit product"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          title="Delete product"
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="pti-card w-full max-w-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {editingId ? "Edit Product / Service" : "Add Product / Service"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="pti-label">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. UI/UX Design Sprint"
                  className="pti-input"
                />
              </div>
              <div>
                <label className="pti-label">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Detailed billing description"
                  className="pti-input"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="pti-label">Unit Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.unitPrice}
                    onChange={(e) => setForm((f) => ({ ...f, unitPrice: e.target.value }))}
                    className="pti-input"
                  />
                </div>
                <div>
                  <label className="pti-label">Default Tax (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.taxPercent}
                    onChange={(e) => setForm((f) => ({ ...f, taxPercent: e.target.value }))}
                    className="pti-input"
                  />
                </div>
                <div>
                  <label className="pti-label">SKU (Optional)</label>
                  <input
                    value={form.sku}
                    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                    className="pti-input"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="pti-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="pti-btn-primary">
                  {saving ? "Saving..." : editingId ? "Update Item" : "Save Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
