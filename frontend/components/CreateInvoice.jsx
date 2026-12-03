"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Wand2,
  Plus,
  Trash2,
  Save,
  Download,
  Printer,
  Eye,
  Upload,
  Users,
  Package,
  FileCheck2,
  Loader2,
  Check,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getNavState, setNavState } from "@/lib/navState";
import InvoiceTemplateRenderer from "@/components/templates/InvoiceTemplateRenderer";
import CurrencySelector from "@/components/CurrencySelector";
import AdSlot from "@/components/AdSlot";
import {
  apiFetch,
  INVOICE_TEMPLATES,
  PAYMENT_TERMS,
  computeInvoiceTotals,
  computeLineTotal,
  formatCurrency,
  resolveImageUrl,
} from "@/lib/api";
import { downloadInvoicePdf, printInvoiceDocument } from "@/lib/pdf";

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(36).slice(2, 10);
}

function defaultInvoice(template = "modern") {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return {
    id: uid(),
    invoiceNumber: `INV-${datePart}-${rand}`,
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    paymentTerms: "Net 30",
    poNumber: "",
    template,
    currency: "USD",
    status: "draft",
    fromBusinessName: "",
    fromEmail: "",
    fromPhone: "",
    fromAddress: "",
    fromWebsite: "",
    fromTaxId: "",
    client: { name: "", company: "", email: "", phone: "", address: "" },
    items: [
      {
        id: uid(),
        name: "",
        description: "",
        qty: 1,
        unitPrice: 0,
        discount: 0,
        taxPercent: 0,
      },
    ],
    taxPercent: 0,
    discountType: "percent",
    discountValue: 0,
    shipping: 0,
    amountPaid: 0,
    logoDataUrl: null,
    stampDataUrl: null,
    signatureDataUrl: null,
    signatureName: "",
    signatureTitle: "",
    notes: "",
  };
}

export default function CreateInvoice() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params?.id;
  const isEditing = Boolean(id && id !== "new");
  const initialTemplate = searchParams?.get("template") || "modern";

  const { getToken, isSignedIn } = useAuth();
  const previewRef = useRef(null);

  const [invoice, setInvoice] = useState(() => defaultInvoice(initialTemplate));
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // AI states
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiItemBusyIdx, setAiItemBusyIdx] = useState(null);
  const [aiTermsBusy, setAiTermsBusy] = useState(false);
  const [aiAssistBusy, setAiAssistBusy] = useState(false);

  const showToast = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: "", message: "" }), 5000);
  };

  // Load saved clients, products, business profile, and (if editing) the existing invoice
  const loadInitialData = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const token = await getToken();
      if (!token) return;

      const [clientsRes, productsRes, profileRes] = await Promise.all([
        apiFetch("/api/clients", { token }).catch(() => ({ data: [] })),
        apiFetch("/api/products", { token }).catch(() => ({ data: [] })),
        apiFetch("/api/businessProfile/me", { token }).catch(() => ({ data: null })),
      ]);

      setClients(Array.isArray(clientsRes?.data) ? clientsRes.data : []);
      setProducts(Array.isArray(productsRes?.data) ? productsRes.data : []);

      const profile = profileRes?.data;

      if (isEditing) {
        const navData = getNavState(id);
        let existing = navData;
        if (!existing) {
          const invRes = await apiFetch(`/api/invoices/${encodeURIComponent(id)}`, { token });
          existing = invRes?.data;
        }
        if (existing) {
          setInvoice({
            ...defaultInvoice(existing.template || profile?.defaultTemplate || "modern"),
            ...existing,
            id: existing._id || existing.id || id,
            client: {
              name: existing.client?.name || "",
              company: existing.client?.company || "",
              email: existing.client?.email || "",
              phone: existing.client?.phone || "",
              address: existing.client?.address || "",
            },
            items:
              Array.isArray(existing.items) && existing.items.length
                ? existing.items.map((it, i) => ({
                    id: it.id || String(i + 1),
                    name: it.name || "",
                    description: it.description || "",
                    qty: it.qty ?? 1,
                    unitPrice: it.unitPrice ?? 0,
                    discount: it.discount ?? 0,
                    taxPercent: it.taxPercent ?? 0,
                  }))
                : defaultInvoice().items,
            logoDataUrl: resolveImageUrl(existing.logoDataUrl || existing.logoUrl),
            stampDataUrl: resolveImageUrl(existing.stampDataUrl || existing.stampUrl),
            signatureDataUrl: resolveImageUrl(existing.signatureDataUrl || existing.signatureUrl),
          });
        }
      } else if (profile) {
        setInvoice((prev) => ({
          ...prev,
          fromBusinessName: prev.fromBusinessName || profile.businessName || "",
          fromEmail: prev.fromEmail || profile.email || "",
          fromPhone: prev.fromPhone || profile.phone || "",
          fromAddress: prev.fromAddress || profile.address || "",
          fromWebsite: prev.fromWebsite || profile.website || "",
          fromTaxId: prev.fromTaxId || profile.taxId || "",
          taxPercent: prev.taxPercent || profile.defaultTaxPercent || 0,
          currency: profile.defaultCurrency || prev.currency || "USD",
          paymentTerms: profile.defaultPaymentTerms || prev.paymentTerms || "Net 30",
          template: searchParams?.get("template") || profile.defaultTemplate || prev.template,
          logoDataUrl: prev.logoDataUrl || resolveImageUrl(profile.logoUrl),
          stampDataUrl: prev.stampDataUrl || resolveImageUrl(profile.stampUrl),
          signatureDataUrl: prev.signatureDataUrl || resolveImageUrl(profile.signatureUrl),
          signatureName: prev.signatureName || profile.signatureOwnerName || "",
          signatureTitle: prev.signatureTitle || profile.signatureOwnerTitle || "",
        }));
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load invoice data.");
    } finally {
      setLoading(false);
    }
  }, [getToken, id, isEditing, isSignedIn, searchParams]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadInitialData();
    }, 0);
    return () => clearTimeout(t);
  }, [loadInitialData]);

  const updateField = (field, value) =>
    setInvoice((prev) => ({ ...prev, [field]: value }));

  const updateClient = (field, value) =>
    setInvoice((prev) => ({
      ...prev,
      client: { ...(prev.client || {}), [field]: value },
    }));

  const updateItem = (idx, field, value) => {
    setInvoice((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, items: next };
    });
  };

  const addItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: uid(), name: "", description: "", qty: 1, unitPrice: 0, discount: 0, taxPercent: 0 },
      ],
    }));
  };

  const removeItem = (idx) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const handleSelectSavedClient = (clientId) => {
    const found = clients.find((c) => c._id === clientId);
    if (!found) return;
    setInvoice((prev) => ({
      ...prev,
      client: {
        name: found.name || "",
        company: found.company || "",
        email: found.email || "",
        phone: found.phone || "",
        address: found.address || "",
      },
    }));
  };

  const handleAddSavedProduct = (productId) => {
    const found = products.find((p) => p._id === productId);
    if (!found) return;
    setInvoice((prev) => {
      const nonEmpty = prev.items.filter(
        (it) => it.name?.trim() || it.description?.trim() || Number(it.unitPrice) > 0
      );
      return {
        ...prev,
        items: [
          ...nonEmpty,
          {
            id: uid(),
            name: found.name,
            description: found.description || "",
            qty: 1,
            unitPrice: found.unitPrice ?? 0,
            discount: 0,
            taxPercent: found.taxPercent ?? 0,
          },
        ],
      };
    });
  };

  const handleImageUpload = (file, kind) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => updateField(`${kind}DataUrl`, e.target?.result || null);
    reader.readAsDataURL(file);
  };

  // AI 1: Smart Invoice Generator
  const handleSmartAiGenerate = async () => {
    if (!aiPrompt.trim()) {
      showToast("error", "Enter a short description of your invoice first.");
      return;
    }
    setAiBusy(true);
    try {
      const token = await getToken();
      const res = await apiFetch("/api/ai/generate", {
        method: "POST",
        token,
        body: { prompt: aiPrompt.trim() },
      });
      const d = res?.data;
      if (d) {
        setInvoice((prev) => ({
          ...prev,
          issueDate: d.issueDate || prev.issueDate,
          dueDate: d.dueDate || prev.dueDate,
          paymentTerms: d.paymentTerms || prev.paymentTerms,
          poNumber: d.poNumber || prev.poNumber,
          currency: d.currency || prev.currency,
          fromBusinessName: d.fromBusinessName || prev.fromBusinessName,
          fromEmail: d.fromEmail || prev.fromEmail,
          fromPhone: d.fromPhone || prev.fromPhone,
          fromAddress: d.fromAddress || prev.fromAddress,
          fromWebsite: d.fromWebsite || prev.fromWebsite,
          fromTaxId: d.fromTaxId || prev.fromTaxId,
          client: {
            name: d.client?.name || prev.client.name,
            company: d.client?.company || prev.client.company,
            email: d.client?.email || prev.client.email,
            phone: d.client?.phone || prev.client.phone,
            address: d.client?.address || prev.client.address,
          },
          items:
            Array.isArray(d.items) && d.items.length
              ? d.items.map((it) => ({
                  id: uid(),
                  name: it.name || "",
                  description: it.description || "",
                  qty: it.qty ?? 1,
                  unitPrice: it.unitPrice ?? 0,
                  discount: it.discount ?? 0,
                  taxPercent: it.taxPercent ?? 0,
                }))
              : prev.items,
          taxPercent: d.taxPercent ?? prev.taxPercent,
          discountValue: d.discountValue ?? prev.discountValue,
          shipping: d.shipping ?? prev.shipping,
          notes: d.notes || prev.notes,
        }));
        showToast("success", "AI populated the invoice! Review and edit any fields below.");
      }
    } catch (err) {
      showToast("error", err?.message || "AI generation failed.");
    } finally {
      setAiBusy(false);
    }
  };

  // AI 2: Improve single line item description
  const handleAiImproveDescription = async (idx) => {
    const item = invoice.items[idx];
    const seed = item?.description?.trim() || item?.name?.trim();
    if (!seed) {
      showToast("error", "Enter an item name or rough description first.");
      return;
    }
    setAiItemBusyIdx(idx);
    try {
      const token = await getToken();
      const res = await apiFetch("/api/ai/describe", {
        method: "POST",
        token,
        body: { itemName: item.name, text: seed },
      });
      if (res?.description) {
        updateItem(idx, "description", res.description);
        showToast("success", "Description improved with AI.");
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to improve description.");
    } finally {
      setAiItemBusyIdx(null);
    }
  };

  // AI 3: Suggest line items from prompt
  const handleAiSuggestItems = async () => {
    const seed = aiPrompt.trim() || invoice.notes?.trim() || invoice.items[0]?.name?.trim();
    if (!seed) {
      showToast("error", "Enter a brief project description in the AI box above first.");
      return;
    }
    setAiAssistBusy(true);
    try {
      const token = await getToken();
      const res = await apiFetch("/api/ai/assist", {
        method: "POST",
        token,
        body: { prompt: seed, currency: invoice.currency },
      });
      const suggested = res?.data?.items;
      if (Array.isArray(suggested) && suggested.length) {
        setInvoice((prev) => ({
          ...prev,
          items: suggested.map((it) => ({ ...it, id: uid() })),
          notes: prev.notes || res?.data?.notes || "",
        }));
        showToast("success", `AI suggested ${suggested.length} professional line items.`);
      }
    } catch (err) {
      showToast("error", err?.message || "AI assistant failed.");
    } finally {
      setAiAssistBusy(false);
    }
  };

  // AI 4: Generate payment terms
  const handleAiPaymentTerms = async () => {
    setAiTermsBusy(true);
    try {
      const token = await getToken();
      const res = await apiFetch("/api/ai/payment-terms", {
        method: "POST",
        token,
        body: {
          paymentTerms: invoice.paymentTerms,
          currency: invoice.currency,
          businessName: invoice.fromBusinessName,
        },
      });
      if (res?.terms) {
        updateField("notes", res.terms);
        showToast("success", "Professional payment terms generated.");
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to generate payment terms.");
    } finally {
      setAiTermsBusy(false);
    }
  };

  const totals = computeInvoiceTotals(invoice.items, {
    taxPercent: invoice.taxPercent,
    discountType: invoice.discountType,
    discountValue: invoice.discountValue,
    shipping: invoice.shipping,
    amountPaid: invoice.amountPaid,
  });

  // Save or Update to MongoDB
  const handleSave = async () => {
    const sanitizedItems = (invoice.items || [])
      .map((it, idx) => ({
        id: it.id || String(idx + 1),
        name: String(it.name || "").trim(),
        description: String(it.description || it.name || "").trim(),
        qty: Math.max(0.01, Number(it.qty) || 1),
        unitPrice: Math.max(0, Number(it.unitPrice) || 0),
        discount: Math.min(100, Math.max(0, Number(it.discount) || 0)),
        taxPercent: Math.max(0, Number(it.taxPercent) || 0),
      }))
      .filter((it) => it.name || it.description);

    if (!sanitizedItems.length) {
      showToast("error", "Add at least one item with a name or description.");
      return;
    }

    setSaving(true);
    try {
      const token = await getToken();
      if (!token) {
        router.push("/login");
        return;
      }

      const payload = {
        ...invoice,
        items: sanitizedItems,
        taxPercent: Math.max(0, Number(invoice.taxPercent) || 0),
        discountValue: Math.max(0, Number(invoice.discountValue) || 0),
        shipping: Math.max(0, Number(invoice.shipping) || 0),
        amountPaid: Math.max(0, Number(invoice.amountPaid) || 0),
        ...totals,
      };

      const targetId = invoice._id || invoice.id;
      const endpoint = isEditing ? `/api/invoices/${encodeURIComponent(targetId)}` : "/api/invoices";
      const method = isEditing ? "PUT" : "POST";

      const res = await apiFetch(endpoint, { method, token, body: payload });
      const saved = res?.data;
      showToast("success", isEditing ? "Invoice updated!" : "Invoice saved to database!");
      if (saved?._id) {
        setNavState(saved._id, saved);
        router.push(`/app/invoices/${saved._id}/preview`);
      } else {
        router.push("/app/invoices");
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to save invoice.");
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!previewRef.current) return;
    setDownloading(true);
    try {
      await downloadInvoicePdf(previewRef.current, invoice.invoiceNumber || "invoice");
    } catch (err) {
      showToast("error", err?.message || "PDF download failed.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-sm text-slate-500">Loading invoice editor...</div>;
  }

  return (
    <div className="space-y-5">
      {/* Header & Primary Actions */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isEditing ? `Edit Invoice #${invoice.invoiceNumber}` : "Create Invoice"}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Use AI assistance or build manually with live calculations and instant PDF export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="pti-btn-secondary py-2 text-xs"
          >
            <Eye className="h-4 w-4" />
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
          <button
            type="button"
            onClick={() => printInvoiceDocument(invoice.invoiceNumber)}
            className="pti-btn-secondary py-2 text-xs"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="pti-btn-secondary py-2 text-xs"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Exporting..." : "PDF"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="pti-btn-primary py-2 text-xs"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? "Saving..." : isEditing ? "Update Invoice" : "Save Invoice"}
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div
          role="alert"
          className={`no-print flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <Check className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Smart AI Invoice Generator Bar */}
      <div className="no-print pti-card border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/20">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-4 w-4" />
            Smart AI Invoice Generator
          </div>
          <span className="text-[11px] text-slate-500">
            Describe client, services, prices & terms — review before saving
          </span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder='e.g. "Bill Sarah Chen at Acme Corp for 2 website redesigns at $1,200 each and 5 hrs SEO at $80/hr, 8% tax, Net 15"'
            className="pti-input flex-1 bg-white dark:bg-slate-900"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSmartAiGenerate}
              disabled={aiBusy}
              className="pti-btn-primary shrink-0 text-xs"
            >
              {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {aiBusy ? "Generating..." : "Auto-Fill Invoice"}
            </button>
            <button
              type="button"
              onClick={handleAiSuggestItems}
              disabled={aiAssistBusy}
              className="pti-btn-secondary shrink-0 text-xs"
              title="Suggest structured line items from prompt"
            >
              {aiAssistBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
              Suggest Items
            </button>
          </div>
        </div>
      </div>

      {/* Template Selector Strip */}
      <div className="no-print flex items-center gap-2 overflow-x-auto pb-1">
        {INVOICE_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => updateField("template", tpl.id)}
            className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              invoice.template === tpl.id
                ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tpl.accent }} />
            {tpl.name}
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className={`grid gap-6 ${showPreview ? "xl:grid-cols-12" : "grid-cols-1"}`}>
        {/* Form Column */}
        <div className={`no-print space-y-5 ${showPreview ? "xl:col-span-6" : ""}`}>
          {/* Invoice Metadata */}
          <div className="pti-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
              Invoice Details
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="pti-label">Invoice Number</label>
                <input
                  value={invoice.invoiceNumber}
                  onChange={(e) => updateField("invoiceNumber", e.target.value)}
                  className="pti-input font-mono"
                />
              </div>
              <div>
                <label className="pti-label">Invoice Date</label>
                <input
                  type="date"
                  value={invoice.issueDate}
                  onChange={(e) => updateField("issueDate", e.target.value)}
                  className="pti-input"
                />
              </div>
              <div>
                <label className="pti-label">Due Date</label>
                <input
                  type="date"
                  value={invoice.dueDate}
                  onChange={(e) => updateField("dueDate", e.target.value)}
                  className="pti-input"
                />
              </div>
              <div>
                <label className="pti-label">Currency (150+ ISO 4217)</label>
                <CurrencySelector
                  value={invoice.currency}
                  onChange={(code) => updateField("currency", code)}
                />
              </div>
              <div>
                <label className="pti-label">Payment Terms</label>
                <select
                  value={invoice.paymentTerms}
                  onChange={(e) => updateField("paymentTerms", e.target.value)}
                  className="pti-input"
                >
                  {PAYMENT_TERMS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="pti-label">PO Number</label>
                <input
                  placeholder="Optional"
                  value={invoice.poNumber}
                  onChange={(e) => updateField("poNumber", e.target.value)}
                  className="pti-input"
                />
              </div>
              <div>
                <label className="pti-label">Status</label>
                <select
                  value={invoice.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="pti-input"
                >
                  <option value="draft">Draft</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>
          </div>

          {/* Business Info */}
          <div className="pti-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Business Information (From)
              </h2>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">
                <Upload className="h-3.5 w-3.5" />
                {invoice.logoDataUrl ? "Change Logo" : "Upload Logo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], "logo")}
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Business Name"
                value={invoice.fromBusinessName}
                onChange={(e) => updateField("fromBusinessName", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Business Email"
                value={invoice.fromEmail}
                onChange={(e) => updateField("fromEmail", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Phone"
                value={invoice.fromPhone}
                onChange={(e) => updateField("fromPhone", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Website"
                value={invoice.fromWebsite}
                onChange={(e) => updateField("fromWebsite", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Tax ID (EIN / VAT)"
                value={invoice.fromTaxId}
                onChange={(e) => updateField("fromTaxId", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Business Address"
                value={invoice.fromAddress}
                onChange={(e) => updateField("fromAddress", e.target.value)}
                className="pti-input"
              />
            </div>
          </div>

          {/* Client Info + Saved Client Picker */}
          <div className="pti-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Client Information (Bill To)
              </h2>
              {clients.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  <select
                    defaultValue=""
                    onChange={(e) => handleSelectSavedClient(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="" disabled>
                      Fill from saved client...
                    </option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} {c.company ? `(${c.company})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Client Name"
                value={invoice.client?.name || ""}
                onChange={(e) => updateClient("name", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Company"
                value={invoice.client?.company || ""}
                onChange={(e) => updateClient("company", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Client Email"
                value={invoice.client?.email || ""}
                onChange={(e) => updateClient("email", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Client Phone"
                value={invoice.client?.phone || ""}
                onChange={(e) => updateClient("phone", e.target.value)}
                className="pti-input"
              />
              <textarea
                rows={2}
                placeholder="Billing Address"
                value={invoice.client?.address || ""}
                onChange={(e) => updateClient("address", e.target.value)}
                className="pti-input sm:col-span-2"
              />
            </div>
          </div>

          {/* Line Items + Saved Product Picker + AI Description Writer */}
          <div className="pti-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Items & Services
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {products.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Package className="h-3.5 w-3.5 text-slate-400" />
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        handleAddSavedProduct(e.target.value);
                        e.target.value = "";
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="" disabled>
                        + Add saved product...
                      </option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} ({formatCurrency(p.unitPrice, invoice.currency)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <button type="button" onClick={addItem} className="pti-btn-secondary py-1 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Row
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {invoice.items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      placeholder="Item / Service Name"
                      value={item.name}
                      onChange={(e) => updateItem(idx, "name", e.target.value)}
                      className="pti-input"
                    />
                    <div className="flex gap-1.5">
                      <input
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => updateItem(idx, "description", e.target.value)}
                        className="pti-input flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => handleAiImproveDescription(idx)}
                        disabled={aiItemBusyIdx === idx}
                        title="AI Invoice Description Writer"
                        className="shrink-0 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        {aiItemBusyIdx === idx ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Wand2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    <div>
                      <label className="pti-label">Qty</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={item.qty}
                        onChange={(e) => updateItem(idx, "qty", e.target.value)}
                        className="pti-input"
                      />
                    </div>
                    <div>
                      <label className="pti-label">Unit Price</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(idx, "unitPrice", e.target.value)}
                        className="pti-input"
                      />
                    </div>
                    <div>
                      <label className="pti-label">Disc %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discount}
                        onChange={(e) => updateItem(idx, "discount", e.target.value)}
                        className="pti-input"
                      />
                    </div>
                    <div>
                      <label className="pti-label">Tax %</label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={item.taxPercent}
                        onChange={(e) => updateItem(idx, "taxPercent", e.target.value)}
                        className="pti-input"
                      />
                    </div>
                    <div className="flex items-end justify-between">
                      <div className="text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        {formatCurrency(computeLineTotal(item), invoice.currency)}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        aria-label="Remove item"
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary, Calculations, Notes & Payment Terms AI */}
          <div className="pti-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
              Discounts, Tax, Shipping & Payment
            </h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="pti-label">Discount</label>
                <div className="flex">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={invoice.discountValue}
                    onChange={(e) => updateField("discountValue", e.target.value)}
                    className="pti-input rounded-r-none"
                  />
                  <select
                    value={invoice.discountType}
                    onChange={(e) => updateField("discountType", e.target.value)}
                    className="rounded-r-lg border border-l-0 border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="percent">%</option>
                    <option value="fixed">{invoice.currency}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="pti-label">Invoice Tax (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={invoice.taxPercent}
                  onChange={(e) => updateField("taxPercent", e.target.value)}
                  className="pti-input"
                />
              </div>
              <div>
                <label className="pti-label">Shipping / Extra</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={invoice.shipping}
                  onChange={(e) => updateField("shipping", e.target.value)}
                  className="pti-input"
                />
              </div>
              <div>
                <label className="pti-label">Amount Paid</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={invoice.amountPaid}
                  onChange={(e) => updateField("amountPaid", e.target.value)}
                  className="pti-input"
                />
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Notes & Payment Terms
                </label>
                <button
                  type="button"
                  onClick={handleAiPaymentTerms}
                  disabled={aiTermsBusy}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  {aiTermsBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileCheck2 className="h-3.5 w-3.5" />
                  )}
                  Generate Terms with AI
                </button>
              </div>
              <textarea
                rows={3}
                value={invoice.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Payment instructions, bank details, or thank you note..."
                className="pti-input"
              />
            </div>

            {/* Live Breakdown */}
            <div className="mt-4 space-y-1.5 rounded-lg bg-slate-50 p-4 text-xs dark:bg-slate-800/70">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium tabular-nums">{formatCurrency(totals.subtotal, invoice.currency)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatCurrency(totals.discountAmount, invoice.currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Tax</span>
                <span className="font-medium tabular-nums">{formatCurrency(totals.tax, invoice.currency)}</span>
              </div>
              {totals.shipping > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Shipping / Extra</span>
                  <span className="font-medium tabular-nums">{formatCurrency(totals.shipping, invoice.currency)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold dark:border-slate-700">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(totals.total, invoice.currency)}</span>
              </div>
              {totals.amountPaid > 0 && (
                <div className="flex justify-between text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  <span>Remaining Balance</span>
                  <span className="tabular-nums">{formatCurrency(totals.balanceDue, invoice.currency)}</span>
                </div>
              )}
            </div>
          </div>

          <AdSlot slot="generator-banner" />
        </div>

        {/* Live Preview Column (NEVER contains ads) */}
        {showPreview && (
          <div className="xl:col-span-6">
            <div className="sticky top-20">
              <div className="no-print mb-2 flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium capitalize">
                  Live Preview — {invoice.template} Template
                </span>
                <span>Matches downloaded PDF</span>
              </div>
              <div
                id="print-area"
                ref={previewRef}
                className="rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <InvoiceTemplateRenderer invoice={invoice} template={invoice.template} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
