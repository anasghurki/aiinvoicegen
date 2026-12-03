import React, { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PublicInvoiceGenerator from "@/components/PublicInvoiceGenerator";

export const metadata = {
  title: "Create Invoice Online Free — Free PDF Invoice Generator",
  description:
    "Use InvoiceGen's free online invoice generator to create, customize, and download professional PDF invoices in any of 160+ world currencies. No sign-up required.",
  alternates: { canonical: "/invoice-generator" },
};

export default function InvoiceGeneratorPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main>
        <Suspense
          fallback={
            <div className="p-10 text-center text-sm text-slate-500">Loading generator...</div>
          }
        >
          <PublicInvoiceGenerator />
        </Suspense>

        {/* Helpful SEO Guide Section below the generator */}
        <section className="no-print mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
          <div className="pti-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              How to Create a Free PDF Invoice Online
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              You can build and download a complete invoice here without creating an account. Add
              your business name and logo, enter your client&apos;s billing details, and list your
              items or hours. Totals, discounts, taxes, shipping, and remaining balance update
              automatically as you type.
            </p>
            <div className="mt-6 grid gap-5 text-sm sm:grid-cols-3">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  1. Pick a layout &amp; currency
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Choose from 10 layouts or browse our{" "}
                  <Link href="/templates" className="font-medium text-indigo-600 underline">
                    free invoice templates
                  </Link>
                  . Select from over 160 ISO 4217 currencies with proper decimal formatting.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  2. Let AI draft faster
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Want to skip typing? Sign up free to use our{" "}
                  <Link href="/ai-invoice-generator" className="font-medium text-indigo-600 underline">
                    AI invoice generator
                  </Link>
                  , save repeat clients, and store reusable services.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  3. Download or print PDF
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Click Download PDF for a clean A4 file ready to email. New to billing? Read{" "}
                  <Link
                    href="/blog/what-should-an-invoice-include"
                    className="font-medium text-indigo-600 underline"
                  >
                    what every invoice should include
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
