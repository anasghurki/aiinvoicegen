"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, ArrowRight, X, Check } from "lucide-react";
import {
  INVOICE_TEMPLATES,
  INVOICE_TEMPLATE_CATEGORIES,
} from "@/lib/api";
import InvoiceTemplateRenderer from "@/components/templates/InvoiceTemplateRenderer";
import CurrencySelector from "@/components/CurrencySelector";

const BASE_SAMPLE_INVOICE = {
  invoiceNumber: "INV-2026-1042",
  issueDate: "2026-11-15",
  dueDate: "2026-12-15",
  paymentTerms: "Net 30",
  poNumber: "PO-8841",
  currency: "USD",
  status: "unpaid",
  fromBusinessName: "Northstar Digital Studio",
  fromEmail: "billing@northstarstudio.co",
  fromPhone: "+1 (415) 555-0192",
  fromWebsite: "northstarstudio.co",
  fromAddress: "548 Market Street, Suite 412\nSan Francisco, CA 94104",
  fromTaxId: "EIN 84-1290411",
  client: {
    name: "Elena Rostova",
    company: "Horizon Cloud Inc.",
    email: "ap@horizoncloud.io",
    phone: "+1 (212) 555-0148",
    address: "350 Fifth Avenue, Floor 21\nNew York, NY 10118",
  },
  items: [
    {
      id: "1",
      name: "Product UI/UX Redesign",
      description: "Complete design system, responsive web screens, and interactive prototypes",
      qty: 1,
      unitPrice: 3200,
      discount: 0,
      taxPercent: 0,
    },
    {
      id: "2",
      name: "Frontend Engineering Sprint",
      description: "Next.js implementation, accessibility audit, and performance tuning",
      qty: 20,
      unitPrice: 110,
      discount: 5,
      taxPercent: 0,
    },
  ],
  taxPercent: 8.5,
  discountType: "percent",
  discountValue: 0,
  shipping: 0,
  amountPaid: 1000,
  notes: "Please remit payment via ACH or wire transfer within 30 days. Reference INV-2026-1042.",
};

export default function TemplatesGallery({
  selectedTemplate,
  onSelectTemplate,
  useInApp = false,
}) {
  const [category, setCategory] = useState("All");
  const [previewCurrency, setPreviewCurrency] = useState("USD");
  const [previewTpl, setPreviewTpl] = useState(null);

  const sampleInvoice = useMemo(
    () => ({ ...BASE_SAMPLE_INVOICE, currency: previewCurrency }),
    [previewCurrency]
  );

  const filteredTemplates = useMemo(() => {
    if (category === "All") return INVOICE_TEMPLATES;
    return INVOICE_TEMPLATES.filter((t) => t.category === category);
  }, [category]);

  return (
    <div className="space-y-6">
      {/* Category Filter + Live Preview Currency Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {INVOICE_TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                category === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat}
              <span className="ml-1.5 opacity-70">
                {cat === "All"
                  ? INVOICE_TEMPLATES.length
                  : INVOICE_TEMPLATES.filter((t) => t.category === cat).length}
              </span>
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64">
          <CurrencySelector value={previewCurrency} onChange={setPreviewCurrency} />
        </div>
      </div>

      {/* 10 Distinct Templates Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTemplates.map((tpl) => {
          const isSelected = selectedTemplate === tpl.id;
          return (
            <div
              key={tpl.id}
              className={`pti-card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                isSelected ? "ring-2 ring-indigo-600" : "hover:border-indigo-300"
              }`}
            >
              <div
                onClick={() => setPreviewTpl(tpl)}
                className="relative h-72 cursor-pointer overflow-hidden border-b border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="pointer-events-none origin-top-left scale-[0.41] w-[244%] transition-transform duration-300 group-hover:scale-[0.425]">
                  <InvoiceTemplateRenderer invoice={sampleInvoice} template={tpl.id} compact />
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/0 opacity-0 transition-all duration-200 group-hover:bg-slate-950/25 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-lg">
                    <Eye className="h-3.5 w-3.5" /> Live Preview
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: tpl.accent }}
                      />
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {tpl.name}
                      </h3>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {tpl.tagline}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(tpl)}
                    className="pti-btn-secondary flex-1 py-1.5 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  {onSelectTemplate ? (
                    <button
                      type="button"
                      onClick={() => onSelectTemplate(tpl.id)}
                      className="pti-btn-primary flex-1 py-1.5 text-xs"
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Default
                        </>
                      ) : (
                        "Select Template"
                      )}
                    </button>
                  ) : (
                    <Link
                      href={
                        useInApp
                          ? `/app/create-invoice?template=${tpl.id}`
                          : `/invoice-generator?template=${tpl.id}`
                      }
                      className="pti-btn-primary flex-1 py-1.5 text-xs"
                    >
                      Use Template
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Live Preview Modal */}
      {previewTpl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setPreviewTpl(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-slate-100 p-4 shadow-2xl dark:bg-slate-900 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: previewTpl.accent }}
                  />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {previewTpl.name} Template
                  </h3>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {previewTpl.category}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{previewTpl.tagline}</p>
              </div>
              <div className="flex items-center gap-2">
                {onSelectTemplate ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTemplate(previewTpl.id);
                      setPreviewTpl(null);
                    }}
                    className="pti-btn-primary py-1.5 text-xs"
                  >
                    Set as Default
                  </button>
                ) : (
                  <Link
                    href={
                      useInApp
                        ? `/app/create-invoice?template=${previewTpl.id}`
                        : `/invoice-generator?template=${previewTpl.id}`
                    }
                    className="pti-btn-primary py-1.5 text-xs"
                  >
                    Use This Template
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl shadow-lg">
              <InvoiceTemplateRenderer invoice={sampleInvoice} template={previewTpl.id} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
