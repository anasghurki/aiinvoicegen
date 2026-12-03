"use client";

import React from "react";
import {
  computeInvoiceTotals,
  computeLineTotal,
  formatCurrency,
  formatDate,
  resolveImageUrl,
  getEffectiveStatus,
} from "@/lib/api";

function prepareInvoiceData(invoice = {}) {
  const currency = invoice.currency || "USD";
  const items = Array.isArray(invoice.items) ? invoice.items.filter(Boolean) : [];
  const totals = computeInvoiceTotals(items, {
    taxPercent: invoice.taxPercent ?? 0,
    discountType: invoice.discountType || "percent",
    discountValue: invoice.discountValue ?? 0,
    shipping: invoice.shipping ?? 0,
    amountPaid: invoice.amountPaid ?? 0,
  });
  const client =
    typeof invoice.client === "string"
      ? { name: invoice.client, company: "", email: "", phone: "", address: "" }
      : invoice.client || {};
  const logo = resolveImageUrl(invoice.logoDataUrl || invoice.logoUrl || invoice.logo);
  const stamp = resolveImageUrl(invoice.stampDataUrl || invoice.stampUrl || invoice.stamp);
  const signature = resolveImageUrl(
    invoice.signatureDataUrl || invoice.signatureUrl || invoice.signature
  );
  const status = getEffectiveStatus(invoice);
  const hasItemDiscount = items.some((it) => Number(it.discount || 0) > 0);
  const hasItemTax = items.some((it) => Number(it.taxPercent || 0) > 0);

  return {
    currency,
    items,
    totals,
    client,
    logo,
    stamp,
    signature,
    status,
    hasItemDiscount,
    hasItemTax,
  };
}

function SharedItemsTable({
  items,
  currency,
  hasItemDiscount,
  hasItemTax,
  headClass = "bg-slate-100 text-slate-700",
  rowClass = "border-b border-slate-200/80",
  bordered = false,
}) {
  const cellBorder = bordered ? "border border-slate-300" : "";
  return (
    <div className="overflow-x-auto">
      <table className={`w-full border-collapse text-left ${bordered ? "border border-slate-300" : ""}`}>
        <thead>
          <tr className={`text-[11px] font-semibold uppercase tracking-wider ${headClass}`}>
            <th className={`px-3 py-2.5 ${cellBorder}`}>Item & Description</th>
            <th className={`px-3 py-2.5 text-right ${cellBorder}`}>Qty</th>
            <th className={`px-3 py-2.5 text-right ${cellBorder}`}>Rate</th>
            {hasItemDiscount && <th className={`px-3 py-2.5 text-right ${cellBorder}`}>Disc %</th>}
            {hasItemTax && <th className={`px-3 py-2.5 text-right ${cellBorder}`}>Tax %</th>}
            <th className={`px-3 py-2.5 text-right ${cellBorder}`}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-6 text-center text-xs text-slate-400">
                No line items added yet.
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr key={item.id || idx} className={`align-top ${rowClass}`}>
                <td className={`px-3 py-3 ${cellBorder}`}>
                  {item.name && <div className="font-semibold text-slate-900">{item.name}</div>}
                  {item.description && item.description !== item.name && (
                    <div className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </div>
                  )}
                  {!item.name && item.description && (
                    <div className="whitespace-pre-line font-medium text-slate-900">
                      {item.description}
                    </div>
                  )}
                </td>
                <td className={`px-3 py-3 text-right tabular-nums text-slate-700 ${cellBorder}`}>
                  {item.qty ?? 1}
                </td>
                <td className={`px-3 py-3 text-right tabular-nums text-slate-700 ${cellBorder}`}>
                  {formatCurrency(item.unitPrice ?? 0, currency)}
                </td>
                {hasItemDiscount && (
                  <td className={`px-3 py-3 text-right tabular-nums text-slate-600 ${cellBorder}`}>
                    {Number(item.discount || 0)}%
                  </td>
                )}
                {hasItemTax && (
                  <td className={`px-3 py-3 text-right tabular-nums text-slate-600 ${cellBorder}`}>
                    {Number(item.taxPercent || 0)}%
                  </td>
                )}
                <td className={`px-3 py-3 text-right font-semibold tabular-nums text-slate-900 ${cellBorder}`}>
                  {formatCurrency(computeLineTotal(item), currency)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function SharedTotals({
  invoice,
  totals,
  currency,
  totalBoxClass = "bg-slate-900 text-white",
  balanceTextClass = "text-indigo-600",
}) {
  return (
    <div className="w-full space-y-2 text-xs">
      <div className="flex justify-between text-slate-600">
        <span>Subtotal</span>
        <span className="font-medium tabular-nums text-slate-900">
          {formatCurrency(totals.subtotal, currency)}
        </span>
      </div>
      {totals.discountAmount > 0 && (
        <div className="flex justify-between text-emerald-700">
          <span>
            Discount
            {invoice.discountType === "fixed" ? "" : ` (${Number(invoice.discountValue || 0)}%)`}
          </span>
          <span className="font-medium tabular-nums">
            -{formatCurrency(totals.discountAmount, currency)}
          </span>
        </div>
      )}
      {(totals.tax > 0 || Number(invoice.taxPercent || 0) > 0) && (
        <div className="flex justify-between text-slate-600">
          <span>
            Tax{Number(invoice.taxPercent || 0) > 0 ? ` (${invoice.taxPercent}%)` : ""}
          </span>
          <span className="font-medium tabular-nums text-slate-900">
            {formatCurrency(totals.tax, currency)}
          </span>
        </div>
      )}
      {totals.shipping > 0 && (
        <div className="flex justify-between text-slate-600">
          <span>Shipping / Additional</span>
          <span className="font-medium tabular-nums text-slate-900">
            {formatCurrency(totals.shipping, currency)}
          </span>
        </div>
      )}
      <div className={`mt-2 flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-bold ${totalBoxClass}`}>
        <span>Total</span>
        <span className="tabular-nums">{formatCurrency(totals.total, currency)}</span>
      </div>
      {totals.amountPaid > 0 && (
        <>
          <div className="flex justify-between pt-1 text-slate-600">
            <span>Amount Paid</span>
            <span className="font-medium tabular-nums text-emerald-700">
              -{formatCurrency(totals.amountPaid, currency)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-slate-900">
            <span>Balance Due</span>
            <span className={`tabular-nums ${balanceTextClass}`}>
              {formatCurrency(totals.balanceDue, currency)}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

function SharedSignatureAndNotes({ invoice, stamp, signature }) {
  return (
    <div className="space-y-4">
      {invoice.notes && (
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Notes & Payment Instructions
          </p>
          <p className="whitespace-pre-line text-xs leading-relaxed text-slate-600">
            {invoice.notes}
          </p>
        </div>
      )}
      {(stamp || signature || invoice.signatureName) && (
        <div className="flex flex-wrap items-end gap-6 pt-1">
          {stamp && <img src={stamp} alt="Stamp" className="max-h-14 w-auto object-contain" />}
          {(signature || invoice.signatureName) && (
            <div>
              {signature && (
                <img src={signature} alt="Signature" className="mb-1 max-h-11 w-auto object-contain" />
              )}
              {invoice.signatureName && (
                <p className="text-xs font-semibold text-slate-900">{invoice.signatureName}</p>
              )}
              {invoice.signatureTitle && (
                <p className="text-[11px] text-slate-500">{invoice.signatureTitle}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * 10 Completely Distinct Invoice Template Architectures
 */
export default function InvoiceTemplateRenderer({ invoice = {}, template, compact = false }) {
  const rawId = (template || invoice.template || "modern").toLowerCase();
  // Backward compatibility aliases
  const id = rawId === "minimal" ? "minimalist" : rawId === "professional" ? "freelancer" : rawId;
  const d = prepareInvoiceData(invoice);
  const pad = compact ? "p-5 text-xs" : "p-8 sm:p-10 text-sm";

  /* 1. MINIMALIST — Swiss typography, hairline rules, 4-col metadata strip */
  if (id === "minimalist") {
    return (
      <div className={`w-full bg-white text-slate-900 ${pad}`}>
        <div className="flex items-start justify-between border-b border-slate-900 pb-6">
          <div>
            {d.logo && <img src={d.logo} alt="Logo" className="mb-3 max-h-10 w-auto object-contain" />}
            <h2 className="text-lg font-semibold tracking-tight">
              {invoice.fromBusinessName || "Your Business"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {[invoice.fromEmail, invoice.fromPhone, invoice.fromWebsite].filter(Boolean).join(" · ")}
            </p>
            {invoice.fromAddress && (
              <p className="mt-1 whitespace-pre-line text-xs text-slate-500">{invoice.fromAddress}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
              Invoice
            </p>
            <p className="mt-1 font-mono text-lg font-bold">#{invoice.invoiceNumber || "INV-0001"}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wider text-slate-500">{d.status}</p>
          </div>
        </div>

        <div className="my-6 grid grid-cols-2 gap-4 border-b border-slate-200 pb-6 text-xs sm:grid-cols-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Billed To</p>
            <p className="mt-1 font-semibold text-slate-900">{d.client.name || "Client Name"}</p>
            {d.client.company && <p className="text-slate-600">{d.client.company}</p>}
            {d.client.email && <p className="text-slate-500">{d.client.email}</p>}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Issue Date</p>
            <p className="mt-1 font-mono font-medium">{formatDate(invoice.issueDate)}</p>
            {invoice.poNumber && <p className="mt-1 text-slate-500">PO: {invoice.poNumber}</p>}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Due Date</p>
            <p className="mt-1 font-mono font-medium">{formatDate(invoice.dueDate)}</p>
            {invoice.paymentTerms && <p className="mt-1 text-slate-500">{invoice.paymentTerms}</p>}
          </div>
          <div className="sm:text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Amount Due</p>
            <p className="mt-1 font-mono text-base font-bold">
              {formatCurrency(d.totals.balanceDue, d.currency)}
            </p>
            <p className="text-[10px] text-slate-400">{d.currency}</p>
          </div>
        </div>

        <SharedItemsTable
          items={d.items}
          currency={d.currency}
          hasItemDiscount={d.hasItemDiscount}
          hasItemTax={d.hasItemTax}
          headClass="bg-transparent text-slate-400 border-b border-slate-900"
          rowClass="border-b border-slate-100"
        />

        <div className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
          <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
          <div className="sm:ml-auto sm:max-w-xs w-full">
            <SharedTotals
              invoice={invoice}
              totals={d.totals}
              currency={d.currency}
              totalBoxClass="border-y-2 border-slate-900 bg-transparent text-slate-900 rounded-none px-0"
              balanceTextClass="text-slate-900"
            />
          </div>
        </div>
      </div>
    );
  }

  /* 3. CORPORATE — Full-bleed dark navy executive banner + 3-col info band + striped ledger */
  if (id === "corporate") {
    return (
      <div className="w-full overflow-hidden bg-white text-slate-900">
        <div className="bg-[#162d4c] px-8 py-7 text-white sm:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {d.logo && (
                <div className="rounded-lg bg-white p-2">
                  <img src={d.logo} alt="Logo" className="max-h-10 w-auto object-contain" />
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  {invoice.fromBusinessName || "Corporate Entity"}
                </h2>
                <p className="text-xs text-slate-300">
                  {[invoice.fromWebsite, invoice.fromTaxId ? `Tax ID: ${invoice.fromTaxId}` : ""]
                    .filter(Boolean)
                    .join("  |  ")}
                </p>
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-2xl font-bold uppercase tracking-widest text-white">INVOICE</div>
              <div className="mt-0.5 font-mono text-sm text-sky-200">
                #{invoice.invoiceNumber || "INV-0001"}
              </div>
            </div>
          </div>
        </div>

        <div className={pad}>
          <div className="mb-8 grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3">
            <div>
              <p className="font-bold uppercase tracking-wider text-[#162d4c]">From</p>
              <p className="mt-1 font-semibold">{invoice.fromBusinessName || "—"}</p>
              {invoice.fromAddress && <p className="whitespace-pre-line text-slate-600">{invoice.fromAddress}</p>}
              {invoice.fromEmail && <p className="text-slate-600">{invoice.fromEmail}</p>}
              {invoice.fromPhone && <p className="text-slate-600">{invoice.fromPhone}</p>}
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[#162d4c]">Bill To</p>
              <p className="mt-1 font-semibold">{d.client.name || "—"}</p>
              {d.client.company && <p className="font-medium text-slate-700">{d.client.company}</p>}
              {d.client.address && <p className="whitespace-pre-line text-slate-600">{d.client.address}</p>}
              {d.client.email && <p className="text-slate-600">{d.client.email}</p>}
            </div>
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wider text-[#162d4c]">Billing Summary</p>
              <div className="flex justify-between"><span className="text-slate-500">Issued:</span><span className="font-medium">{formatDate(invoice.issueDate)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Due:</span><span className="font-medium">{formatDate(invoice.dueDate)}</span></div>
              {invoice.paymentTerms && <div className="flex justify-between"><span className="text-slate-500">Terms:</span><span className="font-medium">{invoice.paymentTerms}</span></div>}
              {invoice.poNumber && <div className="flex justify-between"><span className="text-slate-500">PO #:</span><span className="font-medium">{invoice.poNumber}</span></div>}
              <div className="flex justify-between"><span className="text-slate-500">Status:</span><span className="font-semibold uppercase">{d.status}</span></div>
            </div>
          </div>

          <SharedItemsTable
            items={d.items}
            currency={d.currency}
            hasItemDiscount={d.hasItemDiscount}
            hasItemTax={d.hasItemTax}
            headClass="bg-[#162d4c] text-white"
            rowClass="even:bg-slate-50 border-b border-slate-200"
          />

          <div className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
            <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
            <div className="sm:ml-auto sm:max-w-xs w-full">
              <SharedTotals
                invoice={invoice}
                totals={d.totals}
                currency={d.currency}
                totalBoxClass="bg-[#162d4c] text-white"
                balanceTextClass="text-[#162d4c]"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-8 py-3 text-center text-[11px] text-slate-500">
          Thank you for your business. Please reference invoice #{invoice.invoiceNumber} on all payments.
        </div>
      </div>
    );
  }

  /* 4. CREATIVE STUDIO — True 2-column split with left violet sidebar */
  if (id === "creative") {
    return (
      <div className="grid w-full overflow-hidden bg-white text-slate-900 sm:grid-cols-12">
        <div className="flex flex-col justify-between bg-violet-700 p-6 text-white sm:col-span-4">
          <div className="space-y-6">
            <div>
              {d.logo && (
                <div className="mb-3 inline-block rounded-xl bg-white/95 p-2">
                  <img src={d.logo} alt="Logo" className="max-h-10 w-auto object-contain" />
                </div>
              )}
              <h2 className="text-lg font-extrabold tracking-tight">
                {invoice.fromBusinessName || "Creative Studio"}
              </h2>
              {invoice.fromAddress && (
                <p className="mt-1 whitespace-pre-line text-xs text-violet-200">{invoice.fromAddress}</p>
              )}
              <p className="mt-2 text-xs text-violet-100">{invoice.fromEmail}</p>
              <p className="text-xs text-violet-100">{invoice.fromPhone}</p>
              {invoice.fromWebsite && <p className="text-xs text-violet-200">{invoice.fromWebsite}</p>}
            </div>

            <div className="space-y-2 border-t border-violet-500/50 pt-4 text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-violet-300">Invoice #</span>
                <p className="font-mono font-bold">{invoice.invoiceNumber || "INV-0001"}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-violet-300">Issued</span>
                <p className="font-medium">{formatDate(invoice.issueDate)}</p>
              </div>
              {invoice.dueDate && (
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-violet-300">Due Date</span>
                  <p className="font-medium">{formatDate(invoice.dueDate)}</p>
                </div>
              )}
              {invoice.paymentTerms && (
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-violet-300">Terms</span>
                  <p className="font-medium">{invoice.paymentTerms}</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-violet-900/60 p-4">
            <p className="text-[10px] uppercase tracking-wider text-violet-300">Balance Due</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums">
              {formatCurrency(d.totals.balanceDue, d.currency)}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-violet-200">{d.status}</p>
          </div>
        </div>

        <div className={`sm:col-span-8 ${pad}`}>
          <div className="mb-6 flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">
                Prepared For
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                {d.client.name || "Client Name"}
              </h3>
              {d.client.company && <p className="text-xs font-medium text-slate-600">{d.client.company}</p>}
              {d.client.address && <p className="mt-1 whitespace-pre-line text-xs text-slate-500">{d.client.address}</p>}
              {d.client.email && <p className="text-xs text-slate-500">{d.client.email}</p>}
            </div>
            <div className="text-right text-2xl font-black tracking-tight text-violet-200">
              INVOICE
            </div>
          </div>

          <SharedItemsTable
            items={d.items}
            currency={d.currency}
            hasItemDiscount={d.hasItemDiscount}
            hasItemTax={d.hasItemTax}
            headClass="bg-violet-50 text-violet-900 border-y border-violet-100"
            rowClass="border-b border-slate-100"
          />

          <div className="avoid-break mt-8 grid gap-6 sm:grid-cols-2">
            <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
            <SharedTotals
              invoice={invoice}
              totals={d.totals}
              currency={d.currency}
              totalBoxClass="bg-violet-700 text-white"
              balanceTextClass="text-violet-700"
            />
          </div>
        </div>
      </div>
    );
  }

  /* 5. ELEGANT — Centered editorial serif header on warm alabaster paper */
  if (id === "elegant") {
    return (
      <div className={`w-full bg-[#fcfaf6] font-serif text-stone-900 ${pad}`}>
        <div className="border-b border-stone-300 pb-6 text-center">
          {d.logo && (
            <img src={d.logo} alt="Logo" className="mx-auto mb-3 max-h-12 w-auto object-contain" />
          )}
          <h2 className="text-2xl font-bold tracking-wide text-stone-900">
            {invoice.fromBusinessName || "Atelier & Co."}
          </h2>
          <p className="mt-1 font-sans text-xs text-stone-500">
            {[invoice.fromAddress?.replace(/\n/g, ", "), invoice.fromEmail, invoice.fromPhone]
              .filter(Boolean)
              .join("  •  ")}
          </p>
          <div className="mt-4 inline-flex items-center gap-3 border-y border-amber-800/30 px-6 py-1.5 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-amber-900">
            <span>Invoice</span>
            <span>#{invoice.invoiceNumber || "INV-0001"}</span>
          </div>
        </div>

        <div className="my-7 grid gap-6 font-sans text-xs sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-400">
              Addressed To
            </p>
            <p className="mt-1 font-serif text-base font-bold text-stone-900">
              {d.client.name || "Client Name"}
            </p>
            {d.client.company && <p className="text-stone-700">{d.client.company}</p>}
            {d.client.address && <p className="mt-1 whitespace-pre-line text-stone-500">{d.client.address}</p>}
            {d.client.email && <p className="text-stone-500">{d.client.email}</p>}
          </div>
          <div className="space-y-1.5 sm:text-right">
            <p><span className="text-stone-400">Issued:</span> <strong className="text-stone-800">{formatDate(invoice.issueDate)}</strong></p>
            {invoice.dueDate && <p><span className="text-stone-400">Due:</span> <strong className="text-stone-800">{formatDate(invoice.dueDate)}</strong></p>}
            {invoice.paymentTerms && <p><span className="text-stone-400">Terms:</span> <strong className="text-stone-800">{invoice.paymentTerms}</strong></p>}
            {invoice.poNumber && <p><span className="text-stone-400">PO Reference:</span> <strong className="text-stone-800">{invoice.poNumber}</strong></p>}
          </div>
        </div>

        <div className="font-sans">
          <SharedItemsTable
            items={d.items}
            currency={d.currency}
            hasItemDiscount={d.hasItemDiscount}
            hasItemTax={d.hasItemTax}
            headClass="bg-stone-100 text-stone-700 border-y border-stone-300"
            rowClass="border-b border-stone-200/70"
          />
        </div>

        <div className="avoid-break mt-8 grid gap-8 font-sans sm:grid-cols-2">
          <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
          <div className="sm:ml-auto sm:max-w-xs w-full">
            <SharedTotals
              invoice={invoice}
              totals={d.totals}
              currency={d.currency}
              totalBoxClass="bg-stone-900 text-amber-50"
              balanceTextClass="text-amber-900"
            />
          </div>
        </div>

        <p className="mt-10 border-t border-stone-200 pt-4 text-center text-xs italic text-stone-500">
          With appreciation for your continued partnership.
        </p>
      </div>
    );
  }

  /* 6. FREELANCER — Friendly emerald header with highlighted Balance Due pill card */
  if (id === "freelancer") {
    return (
      <div className={`w-full bg-white text-slate-900 ${pad}`}>
        <div className="flex flex-col justify-between gap-5 rounded-2xl bg-emerald-50/80 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            {d.logo && <img src={d.logo} alt="Logo" className="mb-2 max-h-10 w-auto object-contain" />}
            <span className="inline-block rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Invoice #{invoice.invoiceNumber || "INV-0001"}
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              {invoice.fromBusinessName || "Independent Consultant"}
            </h2>
            <p className="text-xs text-slate-600">
              {[invoice.fromEmail, invoice.fromPhone, invoice.fromWebsite].filter(Boolean).join(" • ")}
            </p>
          </div>
          <div className="rounded-xl bg-white px-5 py-4 shadow-sm ring-1 ring-emerald-200 sm:text-right">
            <p className="text-[11px] font-medium text-slate-500">Balance Due</p>
            <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-emerald-700">
              {formatCurrency(d.totals.balanceDue, d.currency)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Due {formatDate(invoice.dueDate)} · <span className="uppercase font-semibold">{d.status}</span>
            </p>
          </div>
        </div>

        <div className="my-6 grid gap-4 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Client</p>
            <p className="mt-1 text-sm font-bold text-slate-900">{d.client.name || "Client Name"}</p>
            {d.client.company && <p className="text-slate-600">{d.client.company}</p>}
            {d.client.email && <p className="text-slate-500">{d.client.email}</p>}
            {d.client.address && <p className="mt-1 whitespace-pre-line text-slate-500">{d.client.address}</p>}
          </div>
          <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Details</p>
            <div className="flex justify-between"><span className="text-slate-500">Issue Date</span><span className="font-medium">{formatDate(invoice.issueDate)}</span></div>
            {invoice.paymentTerms && <div className="flex justify-between"><span className="text-slate-500">Payment Terms</span><span className="font-medium">{invoice.paymentTerms}</span></div>}
            {invoice.poNumber && <div className="flex justify-between"><span className="text-slate-500">PO Number</span><span className="font-medium">{invoice.poNumber}</span></div>}
            {invoice.fromTaxId && <div className="flex justify-between"><span className="text-slate-500">Tax ID</span><span className="font-medium">{invoice.fromTaxId}</span></div>}
          </div>
        </div>

        <SharedItemsTable
          items={d.items}
          currency={d.currency}
          hasItemDiscount={d.hasItemDiscount}
          hasItemTax={d.hasItemTax}
          headClass="bg-emerald-700 text-white"
          rowClass="border-b border-slate-100"
        />

        <div className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
          <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
          <div className="sm:ml-auto sm:max-w-xs w-full">
            <SharedTotals
              invoice={invoice}
              totals={d.totals}
              currency={d.currency}
              totalBoxClass="bg-emerald-600 text-white"
              balanceTextClass="text-emerald-700"
            />
          </div>
        </div>
      </div>
    );
  }

  /* 7. AGENCY — Dark charcoal asymmetric header with coral accent tag */
  if (id === "agency") {
    return (
      <div className="w-full overflow-hidden bg-white text-slate-900">
        <div className="bg-zinc-950 px-8 py-8 text-white sm:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
                Agency Billing
              </span>
              <div className="mt-3 flex items-center gap-3">
                {d.logo && (
                  <img src={d.logo} alt="Logo" className="max-h-10 w-auto rounded bg-white p-1 object-contain" />
                )}
                <h2 className="text-2xl font-black tracking-tight">
                  {invoice.fromBusinessName || "Agency Name"}
                </h2>
              </div>
            </div>
            <div className="sm:text-right">
              <p className="font-mono text-xs text-zinc-400">INVOICE NUMBER</p>
              <p className="font-mono text-xl font-bold text-rose-400">
                #{invoice.invoiceNumber || "INV-0001"}
              </p>
            </div>
          </div>
        </div>

        <div className={pad}>
          <div className="mb-8 grid gap-6 border-b border-zinc-200 pb-6 text-xs sm:grid-cols-3">
            <div>
              <p className="font-bold uppercase tracking-wider text-rose-600">Client</p>
              <p className="mt-1 text-sm font-bold text-zinc-900">{d.client.name || "Client Name"}</p>
              {d.client.company && <p className="font-medium text-zinc-600">{d.client.company}</p>}
              {d.client.address && <p className="mt-1 whitespace-pre-line text-zinc-500">{d.client.address}</p>}
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-rose-600">Studio Contact</p>
              {invoice.fromAddress && <p className="mt-1 whitespace-pre-line text-zinc-600">{invoice.fromAddress}</p>}
              {invoice.fromEmail && <p className="text-zinc-600">{invoice.fromEmail}</p>}
              {invoice.fromPhone && <p className="text-zinc-600">{invoice.fromPhone}</p>}
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="font-bold uppercase tracking-wider text-rose-600">Schedule</p>
              <p className="text-zinc-700">Issued: <strong>{formatDate(invoice.issueDate)}</strong></p>
              <p className="text-zinc-700">Due: <strong>{formatDate(invoice.dueDate)}</strong></p>
              {invoice.paymentTerms && <p className="text-zinc-500">{invoice.paymentTerms}</p>}
              {invoice.poNumber && <p className="text-zinc-500">PO: {invoice.poNumber}</p>}
            </div>
          </div>

          <SharedItemsTable
            items={d.items}
            currency={d.currency}
            hasItemDiscount={d.hasItemDiscount}
            hasItemTax={d.hasItemTax}
            headClass="bg-zinc-900 text-white"
            rowClass="border-b border-zinc-200"
          />

          <div className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
            <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
            <div className="sm:ml-auto sm:max-w-xs w-full">
              <SharedTotals
                invoice={invoice}
                totals={d.totals}
                currency={d.currency}
                totalBoxClass="bg-zinc-950 text-white border-l-4 border-rose-600"
                balanceTextClass="text-rose-600"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* 8. LUXURY — Obsidian & Champagne Gold double-framed prestige layout */
  if (id === "luxury") {
    return (
      <div className="w-full bg-[#111111] p-4 text-stone-900 sm:p-6">
        <div className="border border-amber-500/50 bg-[#fffdf9] p-6 sm:p-9">
          <div className="flex flex-col items-center justify-between gap-4 border-b border-amber-700/30 pb-6 sm:flex-row">
            <div>
              {d.logo && <img src={d.logo} alt="Logo" className="mb-2 max-h-12 w-auto object-contain" />}
              <h2 className="font-serif text-2xl font-bold tracking-wide text-stone-950">
                {invoice.fromBusinessName || "Maison Prestige"}
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                {[invoice.fromEmail, invoice.fromPhone, invoice.fromWebsite].filter(Boolean).join("  |  ")}
              </p>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-700">
                Statement of Account
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-stone-950">
                #{invoice.invoiceNumber || "INV-0001"}
              </p>
            </div>
          </div>

          <div className="my-7 grid gap-6 text-xs sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-700">
                Client
              </p>
              <p className="mt-1 font-serif text-base font-bold text-stone-950">
                {d.client.name || "Client Name"}
              </p>
              {d.client.company && <p className="text-stone-700">{d.client.company}</p>}
              {d.client.address && <p className="mt-1 whitespace-pre-line text-stone-500">{d.client.address}</p>}
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-amber-700/20 bg-amber-50/40 p-3.5">
              <div><span className="text-[10px] uppercase text-stone-400">Issue Date</span><p className="font-semibold">{formatDate(invoice.issueDate)}</p></div>
              <div><span className="text-[10px] uppercase text-stone-400">Due Date</span><p className="font-semibold">{formatDate(invoice.dueDate)}</p></div>
              <div><span className="text-[10px] uppercase text-stone-400">Currency</span><p className="font-semibold">{d.currency}</p></div>
              <div><span className="text-[10px] uppercase text-stone-400">Terms</span><p className="font-semibold">{invoice.paymentTerms || "—"}</p></div>
            </div>
          </div>

          <SharedItemsTable
            items={d.items}
            currency={d.currency}
            hasItemDiscount={d.hasItemDiscount}
            hasItemTax={d.hasItemTax}
            headClass="bg-stone-950 text-amber-300"
            rowClass="border-b border-amber-900/15"
          />

          <div className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
            <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
            <div className="sm:ml-auto sm:max-w-xs w-full">
              <SharedTotals
                invoice={invoice}
                totals={d.totals}
                currency={d.currency}
                totalBoxClass="bg-stone-950 text-amber-300 border border-amber-600/50"
                balanceTextClass="text-amber-800"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* 9. BOLD MODERN — Oversized cobalt typography + bold asymmetric total callout */
  if (id === "bold") {
    return (
      <div className={`w-full bg-white text-slate-900 ${pad}`}>
        <div className="flex flex-col justify-between gap-6 border-b-4 border-blue-600 pb-6 sm:flex-row sm:items-end">
          <div>
            {d.logo && <img src={d.logo} alt="Logo" className="mb-3 max-h-11 w-auto object-contain" />}
            <div className="text-4xl font-black tracking-tighter text-blue-600">INVOICE</div>
            <p className="mt-1 font-mono text-sm font-bold text-slate-700">
              #{invoice.invoiceNumber || "INV-0001"}
            </p>
          </div>
          <div className="rounded-xl bg-blue-600 px-6 py-4 text-white sm:text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-100">
              Total Due ({d.currency})
            </p>
            <p className="mt-0.5 text-2xl font-black tabular-nums">
              {formatCurrency(d.totals.balanceDue, d.currency)}
            </p>
          </div>
        </div>

        <div className="my-7 grid gap-6 text-xs sm:grid-cols-3">
          <div>
            <p className="font-black uppercase tracking-wider text-blue-600">From</p>
            <p className="mt-1 font-bold text-slate-900">{invoice.fromBusinessName || "Business Name"}</p>
            {invoice.fromAddress && <p className="whitespace-pre-line text-slate-600">{invoice.fromAddress}</p>}
            {invoice.fromEmail && <p className="text-slate-600">{invoice.fromEmail}</p>}
          </div>
          <div>
            <p className="font-black uppercase tracking-wider text-blue-600">Bill To</p>
            <p className="mt-1 font-bold text-slate-900">{d.client.name || "Client Name"}</p>
            {d.client.company && <p className="text-slate-700">{d.client.company}</p>}
            {d.client.address && <p className="whitespace-pre-line text-slate-600">{d.client.address}</p>}
          </div>
          <div className="space-y-1">
            <p className="font-black uppercase tracking-wider text-blue-600">Dates</p>
            <p>Issued: <strong>{formatDate(invoice.issueDate)}</strong></p>
            <p>Due: <strong>{formatDate(invoice.dueDate)}</strong></p>
            {invoice.paymentTerms && <p>Terms: <strong>{invoice.paymentTerms}</strong></p>}
            {invoice.poNumber && <p>PO: <strong>{invoice.poNumber}</strong></p>}
          </div>
        </div>

        <SharedItemsTable
          items={d.items}
          currency={d.currency}
          hasItemDiscount={d.hasItemDiscount}
          hasItemTax={d.hasItemTax}
          headClass="bg-blue-50 text-blue-900 border-y-2 border-blue-600"
          rowClass="border-b border-slate-200"
        />

        <div className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
          <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
          <div className="sm:ml-auto sm:max-w-xs w-full">
            <SharedTotals
              invoice={invoice}
              totals={d.totals}
              currency={d.currency}
              totalBoxClass="bg-blue-600 text-white"
              balanceTextClass="text-blue-600"
            />
          </div>
        </div>
      </div>
    );
  }

  /* 10. CLASSIC — Traditional double-bordered accounting ledger with boxed grid */
  if (id === "classic") {
    return (
      <div className="w-full border-2 border-slate-800 bg-white p-6 text-slate-900 sm:p-8">
        <div className="flex flex-col justify-between gap-6 border-b-2 border-slate-800 pb-5 sm:flex-row">
          <div>
            {d.logo && <img src={d.logo} alt="Logo" className="mb-2 max-h-12 w-auto object-contain" />}
            <h2 className="text-xl font-bold uppercase tracking-wide">
              {invoice.fromBusinessName || "Business Name"}
            </h2>
            {invoice.fromAddress && (
              <p className="mt-1 whitespace-pre-line text-xs text-slate-600">{invoice.fromAddress}</p>
            )}
            <p className="mt-1 text-xs text-slate-600">
              {[invoice.fromEmail, invoice.fromPhone, invoice.fromTaxId ? `Tax ID: ${invoice.fromTaxId}` : ""]
                .filter(Boolean)
                .join(" | ")}
            </p>
          </div>
          <div className="w-full sm:w-64">
            <div className="bg-slate-900 px-3 py-1.5 text-center text-sm font-bold uppercase tracking-widest text-white">
              Invoice
            </div>
            <table className="w-full border-collapse border border-slate-400 text-xs">
              <tbody>
                <tr><td className="border border-slate-300 bg-slate-100 px-2 py-1 font-semibold">Invoice #</td><td className="border border-slate-300 px-2 py-1 font-mono">{invoice.invoiceNumber || "INV-0001"}</td></tr>
                <tr><td className="border border-slate-300 bg-slate-100 px-2 py-1 font-semibold">Date</td><td className="border border-slate-300 px-2 py-1">{formatDate(invoice.issueDate)}</td></tr>
                <tr><td className="border border-slate-300 bg-slate-100 px-2 py-1 font-semibold">Due Date</td><td className="border border-slate-300 px-2 py-1">{formatDate(invoice.dueDate)}</td></tr>
                {invoice.poNumber && <tr><td className="border border-slate-300 bg-slate-100 px-2 py-1 font-semibold">PO #</td><td className="border border-slate-300 px-2 py-1">{invoice.poNumber}</td></tr>}
                <tr><td className="border border-slate-300 bg-slate-100 px-2 py-1 font-semibold">Terms</td><td className="border border-slate-300 px-2 py-1">{invoice.paymentTerms || "—"}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="my-5 border border-slate-300 p-3 text-xs">
          <p className="font-bold uppercase tracking-wider text-slate-700">Bill To:</p>
          <p className="mt-1 font-semibold text-slate-900">
            {d.client.name || "Client Name"}{d.client.company ? ` — ${d.client.company}` : ""}
          </p>
          {d.client.address && <p className="whitespace-pre-line text-slate-600">{d.client.address}</p>}
          <p className="text-slate-600">
            {[d.client.email, d.client.phone].filter(Boolean).join(" | ")}
          </p>
        </div>

        <SharedItemsTable
          items={d.items}
          currency={d.currency}
          hasItemDiscount={d.hasItemDiscount}
          hasItemTax={d.hasItemTax}
          headClass="bg-slate-200 text-slate-900"
          rowClass=""
          bordered
        />

        <div className="avoid-break mt-6 grid gap-6 sm:grid-cols-2">
          <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
          <div className="sm:ml-auto sm:max-w-xs w-full">
            <SharedTotals
              invoice={invoice}
              totals={d.totals}
              currency={d.currency}
              totalBoxClass="border-2 border-slate-900 bg-slate-100 text-slate-900 rounded-none"
              balanceTextClass="text-slate-900"
            />
          </div>
        </div>
      </div>
    );
  }

  /* 2. MODERN BUSINESS (Default) — Indigo top bar, structured metadata cards, crisp hierarchy */
  return (
    <div className="w-full overflow-hidden bg-white text-slate-900">
      <div className="h-2 w-full bg-indigo-600" />
      <div className={pad}>
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
          <div className="max-w-md space-y-1">
            {d.logo && <img src={d.logo} alt="Logo" className="mb-2 max-h-12 w-auto object-contain" />}
            <h2 className="text-xl font-bold text-slate-900">
              {invoice.fromBusinessName || "Your Business Name"}
            </h2>
            {invoice.fromAddress && (
              <p className="whitespace-pre-line text-xs text-slate-600">{invoice.fromAddress}</p>
            )}
            <p className="text-xs text-slate-500">
              {[invoice.fromEmail, invoice.fromPhone, invoice.fromWebsite].filter(Boolean).join(" • ")}
            </p>
            {invoice.fromTaxId && <p className="text-xs text-slate-500">Tax ID: {invoice.fromTaxId}</p>}
          </div>

          <div className="sm:text-right">
            <div className="text-3xl font-extrabold tracking-tight text-indigo-600">INVOICE</div>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-700">
              #{invoice.invoiceNumber || "INV-0001"}
            </p>
            <span className="mt-2 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              {d.status}
            </span>
          </div>
        </div>

        <div className="my-7 grid gap-6 text-xs sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Bill To</p>
            <p className="mt-1 text-sm font-bold text-slate-900">{d.client.name || "Client Name"}</p>
            {d.client.company && <p className="font-medium text-slate-700">{d.client.company}</p>}
            {d.client.address && <p className="mt-1 whitespace-pre-line text-slate-600">{d.client.address}</p>}
            {d.client.email && <p className="text-slate-600">{d.client.email}</p>}
            {d.client.phone && <p className="text-slate-600">{d.client.phone}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-4">
            <div><span className="text-[10px] uppercase text-slate-400">Issue Date</span><p className="font-semibold text-slate-900">{formatDate(invoice.issueDate)}</p></div>
            <div><span className="text-[10px] uppercase text-slate-400">Due Date</span><p className="font-semibold text-slate-900">{formatDate(invoice.dueDate)}</p></div>
            <div><span className="text-[10px] uppercase text-slate-400">Terms</span><p className="font-semibold text-slate-900">{invoice.paymentTerms || "—"}</p></div>
            <div><span className="text-[10px] uppercase text-slate-400">Currency</span><p className="font-semibold text-slate-900">{d.currency}</p></div>
            {invoice.poNumber && (
              <div className="col-span-2"><span className="text-[10px] uppercase text-slate-400">PO Number</span><p className="font-semibold text-slate-900">{invoice.poNumber}</p></div>
            )}
          </div>
        </div>

        <SharedItemsTable
          items={d.items}
          currency={d.currency}
          hasItemDiscount={d.hasItemDiscount}
          hasItemTax={d.hasItemTax}
          headClass="bg-indigo-50 text-indigo-900 border-y border-indigo-100"
          rowClass="border-b border-slate-200/70"
        />

        <div className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
          <SharedSignatureAndNotes invoice={invoice} stamp={d.stamp} signature={d.signature} />
          <div className="sm:ml-auto sm:max-w-xs w-full">
            <SharedTotals
              invoice={invoice}
              totals={d.totals}
              currency={d.currency}
              totalBoxClass="bg-indigo-600 text-white"
              balanceTextClass="text-indigo-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
