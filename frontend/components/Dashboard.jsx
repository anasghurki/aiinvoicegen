"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  DollarSign,
  Wallet,
  Plus,
  Users,
  Package,
  Eye,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import AdSlot from "@/components/AdSlot";
import {
  AnimatedStat,
  StaggerContainer,
  StaggerItem,
  SkeletonCard,
  SkeletonRows,
  EASE_PREMIUM,
} from "@/components/MotionPrimitives";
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

export default function Dashboard() {
  const router = useRouter();
  const { getToken, isSignedIn } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getToken();
      if (!token) {
        setError("Please sign in to view your dashboard.");
        setInvoices([]);
        return;
      }
      const res = await apiFetch("/api/invoices", { token });
      setInvoices(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err?.message || "Failed to load dashboard data");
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

  const stats = useMemo(() => {
    let paidCount = 0;
    let unpaidCount = 0;
    let overdueCount = 0;
    let totalRevenue = 0;
    let outstanding = 0;

    for (const inv of invoices) {
      const status = getEffectiveStatus(inv);
      const total = Number(inv.total || 0);
      const balance =
        inv.balanceDue !== undefined
          ? Number(inv.balanceDue)
          : status === "paid"
          ? 0
          : total;

      if (status === "paid") {
        paidCount++;
        totalRevenue += total;
      } else if (status === "overdue") {
        overdueCount++;
        unpaidCount++;
        outstanding += balance;
      } else if (status === "unpaid") {
        unpaidCount++;
        outstanding += balance;
      }
    }

    return {
      totalInvoices: invoices.length,
      paidCount,
      unpaidCount,
      overdueCount,
      totalRevenue,
      outstanding,
    };
  }, [invoices]);

  // Real 6-month revenue chart computed directly from user's invoices
  const monthlyChart = useMemo(() => {
    const now = new Date();
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      buckets.push({
        key,
        label: d.toLocaleDateString("en-US", { month: "short" }),
        paid: 0,
        unpaid: 0,
      });
    }

    for (const inv of invoices) {
      const rawDate = inv.issueDate || inv.createdAt;
      if (!rawDate) continue;
      const key = String(rawDate).slice(0, 7);
      const bucket = buckets.find((b) => b.key === key);
      if (!bucket) continue;
      const status = getEffectiveStatus(inv);
      const amt = Number(inv.total || 0);
      if (status === "paid") bucket.paid += amt;
      else if (status === "unpaid" || status === "overdue") bucket.unpaid += amt;
    }

    const maxVal = Math.max(
      1,
      ...buckets.map((b) => b.paid + b.unpaid)
    );
    return { buckets, maxVal };
  }, [invoices]);

  const primaryCurrency = invoices[0]?.currency || "USD";
  const recentInvoices = useMemo(() => invoices.slice(0, 6), [invoices]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Live summary of your invoices, revenue, and outstanding balances.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchInvoices}
            className="pti-btn-secondary"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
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

      {/* 6 Real KPI Cards with Animated Counters & Skeleton States */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StaggerItem>
            <div className="pti-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Revenue (Paid)
                </span>
                <DollarSign className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                <AnimatedStat
                  value={stats.totalRevenue}
                  formatter={(v) => formatCurrency(v, primaryCurrency)}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">{stats.paidCount} paid invoices</p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="pti-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Outstanding Payments
                </span>
                <Wallet className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                <AnimatedStat
                  value={stats.outstanding}
                  formatter={(v) => formatCurrency(v, primaryCurrency)}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">{stats.unpaidCount} unpaid invoices</p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="pti-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Invoices
                </span>
                <FileText className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                <AnimatedStat value={stats.totalInvoices} />
              </div>
              <div className="mt-1 flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {stats.paidCount} paid
                </span>
                <span className="inline-flex items-center gap-1 text-amber-600">
                  <Clock className="h-3.5 w-3.5" /> {stats.unpaidCount} unpaid
                </span>
                <span className="inline-flex items-center gap-1 text-rose-600">
                  <AlertTriangle className="h-3.5 w-3.5" /> {stats.overdueCount} overdue
                </span>
              </div>
            </div>
          </StaggerItem>
        </StaggerContainer>
      )}

      {/* Monthly Revenue Chart + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="pti-card p-6 lg:col-span-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Monthly Revenue (Last 6 Months)
              </h2>
              <p className="text-xs text-slate-500">
                Computed from your actual invoice issue dates and payment statuses
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" /> Paid
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Unpaid
              </span>
            </div>
          </div>

          <div className="grid h-52 grid-cols-6 items-end gap-3 pt-4">
            {monthlyChart.buckets.map((b) => {
              const paidH = Math.round((b.paid / monthlyChart.maxVal) * 100);
              const unpaidH = Math.round((b.unpaid / monthlyChart.maxVal) * 100);
              return (
                <div key={b.key} className="flex h-full flex-col items-center justify-end gap-2">
                  <div className="flex h-40 w-full max-w-[42px] flex-col justify-end overflow-hidden rounded-t-md bg-slate-100 dark:bg-slate-800">
                    {unpaidH > 0 && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${unpaidH}%` }}
                        transition={{ duration: 0.6, ease: EASE_PREMIUM }}
                        title={`Unpaid: ${formatCurrency(b.unpaid, primaryCurrency)}`}
                        className="w-full bg-amber-400"
                      />
                    )}
                    {paidH > 0 && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${paidH}%` }}
                        transition={{ duration: 0.65, ease: EASE_PREMIUM }}
                        title={`Paid: ${formatCurrency(b.paid, primaryCurrency)}`}
                        className="w-full bg-indigo-600"
                      />
                    )}
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {b.label}
                    </div>
                    <div className="text-[10px] tabular-nums text-slate-400">
                      {b.paid + b.unpaid > 0
                        ? formatCurrency(b.paid + b.unpaid, primaryCurrency)
                        : "—"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pti-card flex flex-col justify-between p-6 lg:col-span-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Quick Actions
            </h2>
            <p className="mt-1 text-xs text-slate-500">Jump straight into your billing workflow</p>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/app/create-invoice"
                className="flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm font-medium text-indigo-700 hover:bg-indigo-100/70 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="h-4 w-4" /> Create New Invoice
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/app/clients"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 text-slate-400" /> Manage Clients
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                href="/app/products"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2.5">
                  <Package className="h-4 w-4 text-slate-400" /> Products & Services
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="pti-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Invoices
            </h2>
            <p className="text-xs text-slate-500">Latest billing activity in your account</p>
          </div>
          <Link
            href="/app/invoices"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            View all →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                <th className="px-6 py-3">Invoice</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Due Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Amount</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {loading ? (
                <SkeletonRows rows={4} cols={6} />
              ) : recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      No invoices yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Create your first invoice manually or with AI.
                    </p>
                    <Link href="/app/create-invoice" className="pti-btn-primary mt-4">
                      Create First Invoice
                    </Link>
                  </td>
                </tr>
              ) : (
                recentInvoices.map((inv) => {
                  const status = getEffectiveStatus(inv);
                  const navId = inv._id || inv.invoiceNumber;
                  return (
                    <tr
                      key={navId}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {inv.client?.name || "Unnamed Client"}
                        </div>
                        {inv.client?.company && (
                          <div className="text-xs text-slate-500">{inv.client.company}</div>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                            STATUS_BADGE[status] || STATUS_BADGE.draft
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(inv.total || 0, inv.currency)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => router.push(`/app/invoices/${navId}/preview`)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Optional Dashboard Banner AdSlot */}
      <AdSlot slot="dashboard-banner" />
    </div>
  );
}
