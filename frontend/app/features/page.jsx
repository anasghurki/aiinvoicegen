import React from "react";
import Link from "next/link";
import {
  Sparkles,
  LayoutTemplate,
  FileDown,
  Users,
  Package,
  BarChart3,
  Calculator,
  Globe,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Features — Online Invoice Maker, PDF Export & Client Tools",
  description:
    "See what InvoiceGen includes for free: AI invoice drafting, 10 PDF templates, 160+ world currencies, tax and discount math, client history, and service catalogs.",
  alternates: { canonical: "/features" },
};

const FEATURE_LIST = [
  {
    icon: Sparkles,
    title: "4 Practical AI Helpers",
    desc: "Draft a full invoice from plain text, polish rough line-item notes, suggest project items, and write clear payment terms.",
  },
  {
    icon: Calculator,
    title: "Automatic Invoice Math",
    desc: "Subtotals, item or invoice discounts, tax percentages, shipping charges, partial payments, and balance due update live.",
  },
  {
    icon: LayoutTemplate,
    title: "10 Distinct PDF Templates",
    desc: "Switch between Minimalist, Modern Business, Corporate, Creative Studio, Elegant, Freelancer, Agency, Luxury, Bold Modern, and Classic.",
  },
  {
    icon: FileDown,
    title: "Multi-Page PDF & Print",
    desc: "Download clean A4 PDF files that match your preview, or print directly from your browser without extra margins or clutter.",
  },
  {
    icon: Users,
    title: "Client Directory & History",
    desc: "Save client contact details once, fill future invoices in one click, and view every past invoice linked to that client.",
  },
  {
    icon: Package,
    title: "Products & Services List",
    desc: "Store your recurring services, hourly rates, SKUs, and default tax rates so building new invoices takes seconds.",
  },
  {
    icon: BarChart3,
    title: "Real Payment Dashboard",
    desc: "Track paid revenue, unpaid invoices, overdue items, and a 6-month billing chart calculated from your saved records.",
  },
  {
    icon: Globe,
    title: "160+ World Currencies",
    desc: "Format invoices in USD, EUR, GBP, PKR, INR, AED, SAR, JPY, KWD, and 150+ other ISO 4217 currencies with accurate decimals.",
  },
  {
    icon: ShieldCheck,
    title: "Private User Accounts",
    desc: "Every account is isolated with signed session authentication so only you can view, edit, or delete your invoices.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Practical Tools for Everyday Invoicing
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Every feature in InvoiceGen is free to use—built to help freelancers and small
            businesses create accurate invoices without spreadsheet headaches.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_LIST.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="pti-card p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Link href="/invoice-generator" className="pti-btn-primary px-6 py-3">
            Create Free Invoice <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/templates" className="pti-btn-secondary px-6 py-3">
            Browse 10 Templates
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
