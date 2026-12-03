import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Disclaimer — InvoiceGen",
  description:
    "Important legal, tax, and AI-output disclaimer for users of InvoiceGen's free invoice generator.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Disclaimer
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              1. Not Legal, Tax, or Accounting Advice
            </h2>
            <p className="mt-2">
              InvoiceGen provides invoicing software, templates, and educational guides for general
              informational and operational convenience. Nothing on this website constitutes legal,
              tax, or certified accounting advice. Always consult a qualified accountant or tax
              advisor regarding local VAT, GST, sales tax, or e-invoicing regulations.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              2. AI-Generated Content Accuracy
            </h2>
            <p className="mt-2">
              AI-assisted invoice extraction, item descriptions, and payment terms are generated
              automatically from your input and may occasionally contain errors or omissions. You
              must review and verify every field before saving or sending an invoice.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              3. Currency Formatting (No Live FX Conversion)
            </h2>
            <p className="mt-2">
              InvoiceGen formats numbers according to standard ISO 4217 currency conventions. It
              does not perform live foreign-exchange currency conversion.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
