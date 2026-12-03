import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TemplatesGallery from "@/components/TemplatesGallery";

export const metadata = {
  title: "Free Invoice Templates PDF — 10 Printable Business Layouts",
  description:
    "Browse 10 free invoice templates ready for PDF download: Minimalist, Modern Business, Corporate, Creative Studio, Elegant, Freelancer, Agency, Luxury, Bold, and Classic.",
  alternates: { canonical: "/templates" },
};

export default function PublicTemplatesPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Free Invoice Templates
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Preview all 10 invoice layouts before you start. Each template has its own header,
            table design, and typography, and works with any currency and your own logo.
          </p>
        </div>

        <TemplatesGallery />

        <div className="mt-8 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-4 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
            <span>✨ New templates coming soon — stay with us!</span>
          </div>
        </div>

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Which Invoice Template Should You Pick?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Solo consultants often prefer <strong>Minimalist</strong> or{" "}
            <strong>Freelancer</strong> for quick one-page bills. Larger B2B teams and agencies
            usually choose <strong>Corporate</strong>, <strong>Agency</strong>, or{" "}
            <strong>Classic</strong> because they highlight PO numbers and formal payment terms.
            You can switch templates at any time inside the{" "}
            <Link href="/invoice-generator" className="font-medium text-indigo-600 underline">
              free online invoice generator
            </Link>{" "}
            without retyping your data.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
