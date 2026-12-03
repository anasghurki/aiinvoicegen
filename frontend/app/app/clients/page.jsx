"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  History,
  X,
  Users,
  Eye,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, formatCurrency, formatDate } from "@/lib/api";

const EMPTY_CLIENT = {
  name: "",
  company: "",
  email: "",
  phone: "",
  address: "",
  notes: "",
};

export default function ClientsPage() {
  const router = useRouter();
  const { getToken, isSignedIn } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CLIENT);
  const [saving, setSaving] = useState(false);

  // Invoice history modal
  const [historyData, setHistoryData] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) return;
      const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await apiFetch(`/api/clients${q}`, { token });
      setClients(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getToken, search]);

  useEffect(() => {
    if (!isSignedIn) return;
    const t = setTimeout(() => {
      loadClients();
    }, 0);
    return () => clearTimeout(t);
  }, [loadClients, isSignedIn]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CLIENT);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      name: c.name || "",
      company: c.company || "",
      email: c.email || "",
      phone: c.phone || "",
      address: c.address || "",
      notes: c.notes || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const token = await getToken();
      if (editingId) {
        await apiFetch(`/api/clients/${editingId}`, {
          method: "PUT",
          token,
          body: form,
        });
      } else {
        await apiFetch("/api/clients", {
          method: "POST",
          token,
          body: form,
        });
      }
      setModalOpen(false);
      await loadClients();
    } catch (err) {
      alert(err?.message || "Failed to save client");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!confirm(`Delete client "${c.name}"?`)) return;
    try {
      const token = await getToken();
      await apiFetch(`/api/clients/${c._id}`, { method: "DELETE", token });
      await loadClients();
    } catch (err) {
      alert(err?.message || "Failed to delete client");
    }
  };

  const openHistory = async (c) => {
    setHistoryLoading(true);
    setHistoryData({ client: c, invoices: [] });
    try {
      const token = await getToken();
      const res = await apiFetch(`/api/clients/${c._id}/invoices`, { token });
      if (res?.data) setHistoryData(res.data);
    } catch (err) {
      alert(err?.message || "Could not load client history");
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Clients
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Save client billing profiles and view each client&apos;s invoice history.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="pti-btn-primary">
          <Plus className="h-4 w-4" /> Add Client
        </button>
      </div>

      <div className="pti-card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name, company, or email..."
            className="pti-input pl-9"
          />
        </div>
      </div>

      <div className="pti-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                <th className="px-5 py-3">Client</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Invoices</th>
                <th className="px-5 py-3 text-right">Total Billed</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                    Loading clients...
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Users className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                      No clients saved yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Add your clients once to auto-fill future invoices in one click.
                    </p>
                    <button type="button" onClick={openCreate} className="pti-btn-primary mt-4">
                      Add First Client
                    </button>
                  </td>
                </tr>
              ) : (
                clients.map((c) => (
                  <tr
                    key={c._id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">{c.name}</div>
                      {c.company && <div className="text-xs text-slate-500">{c.company}</div>}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                      <div>{c.email || "—"}</div>
                      <div>{c.phone || ""}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {c.invoiceCount || 0}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(c.totalBilled || 0, "USD")}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openHistory(c)}
                          title="Invoice history"
                          className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                        >
                          <History className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          title="Edit client"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c)}
                          title="Delete client"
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

      {/* Add / Edit Client Modal */}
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
                {editingId ? "Edit Client" : "Add New Client"}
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
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="pti-label">Client Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="pti-input"
                  />
                </div>
                <div>
                  <label className="pti-label">Company</label>
                  <input
                    value={form.company}
                    onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                    className="pti-input"
                  />
                </div>
                <div>
                  <label className="pti-label">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="pti-input"
                  />
                </div>
                <div>
                  <label className="pti-label">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="pti-input"
                  />
                </div>
              </div>
              <div>
                <label className="pti-label">Billing Address</label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  className="pti-input"
                />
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
                  {saving ? "Saving..." : editingId ? "Update Client" : "Save Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Client Invoice History Modal */}
      {historyData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setHistoryData(null)}
        >
          <div
            className="pti-card max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Invoice History — {historyData.client?.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {historyData.client?.company || historyData.client?.email || ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryData(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {historyLoading ? (
              <p className="py-8 text-center text-sm text-slate-500">Loading history...</p>
            ) : historyData.invoices.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No invoices linked to this client yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {historyData.invoices.map((inv) => (
                  <div
                    key={inv._id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        #{inv.invoiceNumber}
                      </div>
                      <div className="text-xs text-slate-500">
                        Issued {formatDate(inv.issueDate)} • Status: {inv.status}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold tabular-nums">
                        {formatCurrency(inv.total || 0, inv.currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => router.push(`/app/invoices/${inv._id}/preview`)}
                        className="pti-btn-secondary px-2.5 py-1 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
