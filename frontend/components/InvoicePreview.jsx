"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Printer,
  Edit3,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getNavState, setNavState } from "@/lib/navState";
import InvoiceTemplateRenderer from "@/components/templates/InvoiceTemplateRenderer";
import { apiFetch, INVOICE_TEMPLATES, getEffectiveStatus } from "@/lib/api";
import { downloadInvoicePdf, printInvoiceDocument } from "@/lib/pdf";

export default function InvoicePreview() {
  const { id } = useParams();
  const router = useRouter();
  const { getToken } = useAuth();
  const previewRef = useRef(null);

  const initialNav = id ? getNavState(id) : null;
  const [invoice, setInvoice] = useState(initialNav);
  const [template, setTemplate] = useState(initialNav?.template || "modern");
  const [loading, setLoading] = useState(!initialNav && Boolean(id));
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchInvoice = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const token = await getToken();
      const res = await apiFetch(`/api/invoices/${encodeURIComponent(id)}`, { token });
      const data = res?.data;
      if (data) {
        setInvoice(data);
        setTemplate(data.template || "modern");
      } else {
        setError("Invoice not found.");
      }
    } catch (err) {
      setError(err?.message || "Could not load invoice.");
    } finally {
      setLoading(false);
    }
  }, [id, getToken]);

  useEffect(() => {
    if (initialNav || !id) return;
    const t = setTimeout(() => {
      fetchInvoice();
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleDownloadPdf() {
    if (!previewRef.current) return;
    setDownloading(true);
    try {
      await downloadInvoicePdf(
        previewRef.current,
        invoice?.invoiceNumber || "invoice"
      );
    } catch (err) {
      alert(err?.message || "Failed to download PDF");
    } finally {
      setDownloading(false);
    }
  }

  async function handleTogglePaid() {
    if (!invoice?._id) return;
    const current = getEffectiveStatus(invoice);
    const nextStatus = current === "paid" ? "unpaid" : "paid";
    setUpdatingStatus(true);
    try {
      const token = await getToken();
      const res = await apiFetch(`/api/invoices/${invoice._id}/status`, {
        method: "PATCH",
        token,
        body: { status: nextStatus },
      });
      if (res?.data) setInvoice(res.data);
    } catch (err) {
      alert(err?.message || "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-slate-500">
        Loading invoice preview...
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="pti-card mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Invoice Not Found
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {error || "The requested invoice does not exist or was deleted."}
        </p>
        <button
          type="button"
          onClick={() => router.push("/app/invoices")}
          className="pti-btn-primary mt-5"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Invoices
        </button>
      </div>
    );
  }

  const effectiveStatus = getEffectiveStatus(invoice);
  const editId = invoice._id || invoice.id || id;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/app/invoices")}
            className="pti-btn-secondary px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              Invoice #{invoice.invoiceNumber || editId}
            </h1>
            <p className="text-xs text-slate-500">
              Preview, switch templates, print, or export as PDF
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {invoice._id && (
            <button
              type="button"
              onClick={handleTogglePaid}
              disabled={updatingStatus}
              className="pti-btn-secondary py-1.5 text-xs"
            >
              {effectiveStatus === "paid" ? (
                <>
                  <Clock className="h-3.5 w-3.5 text-amber-600" /> Mark Unpaid
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Mark Paid
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setNavState(editId, { ...invoice, template });
              router.push(`/app/invoices/${editId}/edit`);
            }}
            className="pti-btn-secondary py-1.5 text-xs"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit
          </button>

          <button
            type="button"
            onClick={() => printInvoiceDocument(invoice.invoiceNumber)}
            className="pti-btn-secondary py-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="pti-btn-primary py-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? "Generating PDF..." : "Download PDF"}
          </button>
        </div>
      </div>

      {/* Template Switcher */}
      <div className="no-print flex items-center gap-2 overflow-x-auto pb-1">
        {INVOICE_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => setTemplate(tpl.id)}
            className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              template === tpl.id
                ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: tpl.accent }}
            />
            {tpl.name}
          </button>
        ))}
      </div>

      {/* Printable / PDF Invoice Surface (NEVER contains ads) */}
      <div
        id="print-area"
        ref={previewRef}
        className="mx-auto max-w-[850px] rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <InvoiceTemplateRenderer invoice={invoice} template={template} />
      </div>
    </div>
  );
}
