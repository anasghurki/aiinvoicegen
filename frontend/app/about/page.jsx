import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "About Us — InvoiceGen",
  description:
    "Learn why InvoiceGen was built: a fast, free online invoice maker and AI invoice generator designed for freelancers and small businesses worldwide.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          About InvoiceGen
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          InvoiceGen started with a simple goal: make creating and sending a clean PDF invoice fast
          and free for everyone. Most people who work for themselves or run a small team do not
          need heavy accounting suites—they just need an accurate, good-looking invoice they can
          finish in under a minute.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <div className="pti-card p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Built for International Billing
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Whether you bill clients in USD, EUR, GBP, PKR, INR, AED, or JPY, InvoiceGen formats
              amounts with the right currency symbol and decimal precision, and supports EIN, VAT,
              and GST tax numbers.
            </p>
          </div>
          <div className="pti-card p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Free &amp; Straightforward
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every core tool—the public PDF invoice maker, all 10 templates, saved clients,
              product catalogs, and AI drafting—is free with no locked paywalls or watermarks.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/invoice-generator" className="pti-btn-primary">
            Open Free Invoice Generator
          </Link>
          <Link href="/contact" className="pti-btn-secondary">
            Contact Us
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
