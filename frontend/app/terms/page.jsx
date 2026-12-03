import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Terms & Conditions — InvoiceGen",
  description: "Review the terms governing the use of InvoiceGen's free online invoice generator.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p className="mt-2">
              By accessing or using InvoiceGen, you agree to these Terms &amp; Conditions and to
              comply with all applicable local tax, accounting, and commercial invoicing laws.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              2. Free Access &amp; Acceptable Use
            </h2>
            <p className="mt-2">
              InvoiceGen provides free access to its invoice generator, templates, PDF export, and
              account dashboard. You agree not to abuse rate limits, attempt unauthorized access,
              or upload malicious files or unlawful content.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              3. Accuracy &amp; User Responsibility
            </h2>
            <p className="mt-2">
              You are solely responsible for verifying all invoice numbers, tax percentages,
              currencies, totals, legal business identifiers, and AI-generated descriptions before
              issuing any invoice to a client.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              4. Service Availability
            </h2>
            <p className="mt-2">
              InvoiceGen is provided &ldquo;as is&rdquo; without warranties of uninterrupted
              availability. AI-assisted features depend on upstream service capacity and may be
              temporarily unavailable during high demand.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
