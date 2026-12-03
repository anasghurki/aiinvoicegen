"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Eye,
  Edit3,
  Copy,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpDown,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { setNavState } from "@/lib/navState";
import AiInvoiceModal from "@/components/AiInvoiceModal";
import {
  apiFetch,
  formatCurrency,
  formatDate,
  getEffectiveStatus,
} from "@/lib/api";

const STATUS_BADGE = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900",
  unpaid: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-900",
  overdue: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-900",
  draft: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
};

export default function Invoices() {
  const router = useRouter();
  const { getToken, isSignedIn } = useAuth();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState({ key: "createdAt", dir: "desc" });
  const [aiOpen, setAiOpen] = useState(false);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getToken();
      if (!token) {
        setError("Please sign in to view your invoices.");
        setInvoices([]);
        return;
      }
      const res = await apiFetch("/api/invoices", { token });
      setInvoices(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err?.message || "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!isSignedIn) return;
    const t = setTimeout(() => {
      fetchInvoices();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchInvoices, isSignedIn]);

  const filtered = useMemo(() => {
    let arr = [...invoices];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      arr = arr.filter(
        (inv) =>
          (inv.invoiceNumber || "").toLowerCase().includes(q) ||
          (inv.client?.name || "").toLowerCase().includes(q) ||
          (inv.client?.company || "").toLowerCase().includes(q) ||
          (inv.client?.email || "").toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "all") {
      arr = arr.filter((inv) => getEffectiveStatus(inv) === statusFilter);
    }

    if (dateFrom) {
      arr = arr.filter((inv) => (inv.issueDate || "") >= dateFrom);
    }
    if (dateTo) {
      arr = arr.filter((inv) => (inv.issueDate || "") <= dateTo);
    }

    arr.sort((a, b) => {
      const dir = sortBy.dir === "asc" ? 1 : -1;
      if (sortBy.key === "total") return (Number(a.total || 0) - Number(b.total || 0)) * dir;
      if (sortBy.key === "dueDate") {
        return String(a.dueDate || "").localeCompare(String(b.dueDate || "")) * dir;
      }
      if (sortBy.key === "client") {
        return String(a.client?.name || "").localeCompare(String(b.client?.name || "")) * dir;
      }
      return String(a.createdAt || "").localeCompare(String(b.createdAt || "")) * dir;
    });

    return arr;
  }, [invoices, search, statusFilter, dateFrom, dateTo, sortBy]);

  const toggleSort = (key) => {
    setSortBy((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "desc" }
    );
  };

  async function handleTogglePaid(inv) {
    const current = getEffectiveStatus(inv);
    const nextStatus = current === "paid" ? "unpaid" : "paid";
    try {
      const token = await getToken();
      await apiFetch(`/api/invoices/${inv._id}/status`, {
        method: "PATCH",
        token,
        body: { status: nextStatus },
      });
      await fetchInvoices();
    } catch (err) {
      alert(err?.message || "Failed to update status");
    }
  }

  async function handleDuplicate(inv) {
    try {
      const token = await getToken();
      const res = await apiFetch(`/api/invoices/${inv._id}/duplicate`, {
        method: "POST",
        token,
      });
      await fetchInvoices();
      if (res?.data?._id) {
        setNavState(res.data._id, res.data);
        router.push(`/app/invoices/${res.data._id}/edit`);
      }
    } catch (err) {
      alert(err?.message || "Failed to duplicate invoice");
    }
  }

  async function handleDelete(inv) {
    if (!confirm(`Delete invoice #${inv.invoiceNumber}? This cannot be undone.`)) return;
    try {
      const token = await getToken();
      await apiFetch(`/api/invoices/${inv._id}`, { method: "DELETE", token });
      await fetchInvoices();
    } catch (err) {
      alert(err?.message || "Failed to delete invoice");
    }
  }

  async function handleGenerateFromAI(rawText) {
    const token = await getToken();
    if (!token) throw new Error("Please sign in to use AI invoice generation.");
    const aiRes = await apiFetch("/api/ai/generate", {
      method: "POST",
      token,
      body: { prompt: rawText },
    });
    const created = await apiFetch("/api/invoices", {
      method: "POST",
      token,
      body: aiRes.data,
    });
    await fetchInvoices();
    setAiOpen(false);
    if (created?.data?._id) {
      setNavState(created.data._id, created.data);
      router.push(`/app/invoices/${created.data._id}/edit`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, duplicate, mark paid, and download PDFs for all invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAiOpen(true)}
            className="pti-btn-secondary"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Generate with AI
          </button>
          <Link href="/app/create-invoice" className="pti-btn-primary">
            <Plus className="h-4 w-4" />
            Create Invoice
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="pti-card p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by invoice #, client, company, or email..."
              className="pti-input pl-9"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pti-input"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="Issue date from"
              className="pti-input"
            />
          </div>
          <div className="md:col-span-2">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="Issue date to"
              className="pti-input"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="pti-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                <th className="px-5 py-3">Invoice #</th>
                <th className="px-5 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("client")}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    Client <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-5 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("dueDate")}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    Due Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("total")}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    Total <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                    Loading invoices...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      No matching invoices found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Adjust your filters or create a new invoice.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => {
                  const status = getEffectiveStatus(inv);
                  const navId = inv._id || inv.invoiceNumber;
                  return (
                    <tr
                      key={navId}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {inv.client?.name || "Unnamed Client"}
                        </div>
                        <div className="text-xs text-slate-500">
                          {inv.client?.company || inv.client?.email || ""}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                            STATUS_BADGE[status] || STATUS_BADGE.draft
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(inv.total || 0, inv.currency)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setNavState(navId, inv);
                              router.push(`/app/invoices/${navId}/preview`);
                            }}
                            title="Preview & Download PDF"
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNavState(navId, inv);
                              router.push(`/app/invoices/${navId}/edit`);
                            }}
                            title="Edit invoice"
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTogglePaid(inv)}
                            title={status === "paid" ? "Mark Unpaid" : "Mark Paid"}
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                          >
                            {status === "paid" ? (
                              <Clock className="h-4 w-4 text-amber-600" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(inv)}
                            title="Duplicate invoice"
                            className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(inv)}
                            title="Delete invoice"
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AiInvoiceModal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onGenerate={handleGenerateFromAI}
      />
    </div>
  );
}
