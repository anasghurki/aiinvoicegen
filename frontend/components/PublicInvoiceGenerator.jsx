"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Trash2,
  Download,
  Printer,
  Upload,
  Sparkles,
  Eye,
  Edit3,
} from "lucide-react";
import InvoiceTemplateRenderer from "@/components/templates/InvoiceTemplateRenderer";
import CurrencySelector from "@/components/CurrencySelector";
import AdSlot from "@/components/AdSlot";
import {
  INVOICE_TEMPLATES,
  PAYMENT_TERMS,
  computeInvoiceTotals,
  computeLineTotal,
  formatCurrency,
} from "@/lib/api";
import { downloadInvoicePdf, printInvoiceDocument } from "@/lib/pdf";

const todayStr = () => new Date().toISOString().slice(0, 10);

export default function PublicInvoiceGenerator() {
  const searchParams = useSearchParams();
  const initialTemplate = searchParams.get("template") || "modern";
  const previewRef = useRef(null);

  const [downloading, setDownloading] = useState(false);
  const [mobileView, setMobileView] = useState("edit");
  const [invoice, setInvoice] = useState({
    invoiceNumber: `INV-${new Date().getFullYear()}-1001`,
    issueDate: todayStr(),
    dueDate: "",
    paymentTerms: "Net 30",
    poNumber: "",
    currency: "USD",
    status: "unpaid",
    template: initialTemplate,
    fromBusinessName: "",
    fromEmail: "",
    fromPhone: "",
    fromAddress: "",
    fromWebsite: "",
    fromTaxId: "",
    logoDataUrl: null,
    client: { name: "", company: "", email: "", phone: "", address: "" },
    items: [
      {
        id: "1",
        name: "Consulting Services",
        description: "Strategy, design, and implementation support",
        qty: 1,
        unitPrice: 500,
        discount: 0,
        taxPercent: 0,
      },
    ],
    taxPercent: 0,
    discountType: "percent",
    discountValue: 0,
    shipping: 0,
    amountPaid: 0,
    notes: "Thank you for your business. Please remit payment by the due date.",
  });

  const totals = computeInvoiceTotals(invoice.items, {
    taxPercent: invoice.taxPercent,
    discountType: invoice.discountType,
    discountValue: invoice.discountValue,
    shipping: invoice.shipping,
    amountPaid: invoice.amountPaid,
  });

  function updateField(field, value) {
    setInvoice((prev) => ({ ...prev, [field]: value }));
  }

  function updateClient(field, value) {
    setInvoice((prev) => ({
      ...prev,
      client: { ...prev.client, [field]: value },
    }));
  }

  function updateItem(idx, field, value) {
    setInvoice((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, items: next };
    });
  }

  function addItem() {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: String(Date.now()),
          name: "",
          description: "",
          qty: 1,
          unitPrice: 0,
          discount: 0,
          taxPercent: 0,
        },
      ],
    }));
  }

  function removeItem(idx) {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  }

  function handleLogoUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => updateField("logoDataUrl", e.target?.result || null);
    reader.readAsDataURL(file);
  }

  async function handleDownloadPdf() {
    if (!previewRef.current) return;
    setDownloading(true);
    try {
      await downloadInvoicePdf(previewRef.current, invoice.invoiceNumber || "invoice");
    } catch (err) {
      alert(err?.message || "Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Action Bar */}
      <div className="no-print mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Free Online Invoice Generator
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Fill in your invoice details, pick a template, and download a print-ready PDF instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/signup" className="pti-btn-secondary">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Save & Use AI
          </Link>
          <button
            type="button"
            onClick={() => printInvoiceDocument(invoice.invoiceNumber)}
            className="pti-btn-secondary"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="pti-btn-primary"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Generating PDF..." : "Download PDF"}
          </button>
        </div>
      </div>

      {/* Template Selector Strip */}
      <div className="no-print mb-6 flex items-center gap-2 overflow-x-auto pb-1">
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
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: tpl.accent }}
            />
            {tpl.name}
          </button>
        ))}
      </div>

      {/* Mobile View Switcher */}
      <div className="no-print mb-4 flex gap-2 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileView("edit")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
            mobileView === "edit"
              ? "bg-indigo-600 text-white"
              : "bg-white text-slate-700 border border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800"
          }`}
        >
          <Edit3 className="mr-1.5 inline h-3.5 w-3.5" /> Edit Form
        </button>
        <button
          type="button"
          onClick={() => setMobileView("preview")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
            mobileView === "preview"
              ? "bg-indigo-600 text-white"
              : "bg-white text-slate-700 border border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800"
          }`}
        >
          <Eye className="mr-1.5 inline h-3.5 w-3.5" /> Live Preview
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Editor */}
        <div
          className={`no-print space-y-5 xl:col-span-6 ${
            mobileView === "preview" ? "hidden xl:block" : "block"
          }`}
        >
          {/* Business & Logo */}
          <div className="pti-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Business Information
              </h2>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">
                <Upload className="h-3.5 w-3.5" />
                {invoice.logoDataUrl ? "Change Logo" : "Upload Logo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files?.[0])}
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
                placeholder="Email"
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
                placeholder="Website (e.g. yoursite.com)"
                value={invoice.fromWebsite}
                onChange={(e) => updateField("fromWebsite", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Tax ID / EIN / VAT"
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

          {/* Client & Invoice Metadata */}
          <div className="pti-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
              Client & Invoice Details
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Client Name"
                value={invoice.client.name}
                onChange={(e) => updateClient("name", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Client Company"
                value={invoice.client.company}
                onChange={(e) => updateClient("company", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Client Email"
                value={invoice.client.email}
                onChange={(e) => updateClient("email", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Client Phone"
                value={invoice.client.phone}
                onChange={(e) => updateClient("phone", e.target.value)}
                className="pti-input"
              />
              <input
                placeholder="Billing Address"
                value={invoice.client.address}
                onChange={(e) => updateClient("address", e.target.value)}
                className="pti-input sm:col-span-2"
              />
            </div>

            <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-3">
              <div>
                <label className="pti-label">Invoice #</label>
                <input
                  value={invoice.invoiceNumber}
                  onChange={(e) => updateField("invoiceNumber", e.target.value)}
                  className="pti-input"
                />
              </div>
              <div>
                <label className="pti-label">Issue Date</label>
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
                <label className="pti-label">Currency (150+ ISO)</label>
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
            </div>
          </div>

          {/* Line Items */}
          <div className="pti-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Items & Services
              </h2>
              <button type="button" onClick={addItem} className="pti-btn-secondary py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>

            <div className="space-y-3">
              {invoice.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      placeholder="Item Name"
                      value={item.name}
                      onChange={(e) => updateItem(idx, "name", e.target.value)}
                      className="pti-input"
                    />
                    <input
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => updateItem(idx, "description", e.target.value)}
                      className="pti-input"
                    />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    <div>
                      <label className="pti-label">Qty</label>
                      <input
                        type="number"
                        min="0"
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
                        value={item.taxPercent}
                        onChange={(e) => updateItem(idx, "taxPercent", e.target.value)}
                        className="pti-input"
                      />
                    </div>
                    <div className="flex items-end justify-between gap-1">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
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

          {/* Calculations & Notes */}
          <div className="pti-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
              Totals, Tax & Notes
            </h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="pti-label">Discount</label>
                <div className="flex">
                  <input
                    type="number"
                    min="0"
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
                <label className="pti-label">Tax (%)</label>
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
              <label className="pti-label">Notes & Payment Terms</label>
              <textarea
                rows={3}
                value={invoice.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                className="pti-input"
              />
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm dark:bg-slate-800/70">
              <span className="font-medium text-slate-600 dark:text-slate-300">Balance Due</span>
              <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                {formatCurrency(totals.balanceDue, invoice.currency)}
              </span>
            </div>
          </div>

          {/* Non-intrusive AdSlot below the form, never inside the invoice preview */}
          <AdSlot slot="generator-banner" />
        </div>

        {/* Right Live Preview */}
        <div
          className={`xl:col-span-6 ${
            mobileView === "edit" ? "hidden xl:block" : "block"
          }`}
        >
          <div className="sticky top-20">
            <div className="no-print mb-2 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium">Live PDF Preview ({invoice.template})</span>
              <span>A4 Print-Ready</span>
            </div>
            <div id="print-area" ref={previewRef} className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <InvoiceTemplateRenderer invoice={invoice} template={invoice.template} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
