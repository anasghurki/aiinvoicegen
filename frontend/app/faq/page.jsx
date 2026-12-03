import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "FAQ — Online Invoice Generator Questions Answered",
  description:
    "Common questions about InvoiceGen: free PDF invoice downloads, AI invoice drafting, world currencies, VAT/EIN tax fields, and account privacy.",
  alternates: { canonical: "/faq" },
};

const FAQS = [
  {
    q: "Is InvoiceGen really free to use?",
    a: "Yes. Every tool on InvoiceGen—including the public invoice maker, all 10 templates, AI drafting, client & product lists, and unlimited PDF downloads—is free with no paid plans or watermarks.",
  },
  {
    q: "Do I need an account to create and download a PDF invoice?",
    a: "No. You can use the Free Invoice Generator right away without signing up and download your PDF directly. Creating a free account lets you save invoices, store repeat clients and services, track paid/unpaid status, and use AI tools.",
  },
  {
    q: "How does the AI Invoice Generator work?",
    a: "Type or paste a short note describing your client, work items, prices, and payment terms. Our server-side AI fills out the invoice form so you can review and edit every field before saving or downloading.",
  },
  {
    q: "Which currencies and decimal rules are supported?",
    a: "InvoiceGen supports over 160 active ISO 4217 currencies (including USD, EUR, GBP, PKR, INR, AED, SAR, CAD, AUD, JPY, KWD, and more) using standard locale formatting and exact decimal precision—such as 0 decimals for JPY and 3 decimals for KWD.",
  },
  {
    q: "Does InvoiceGen support VAT, GST, or EIN tax IDs and discounts?",
    a: "Yes. You can add your Tax ID (EIN, VAT, or GST) in your business details, apply percentage or fixed discounts, set item-level or invoice-level tax rates, add shipping charges, and record partial payments to show the remaining balance.",
  },
  {
    q: "Will my downloaded PDF match the template I previewed?",
    a: "Yes. All 10 templates (Minimalist, Modern Business, Corporate, Creative Studio, Elegant, Freelancer, Agency, Luxury, Bold Modern, and Classic) render cleanly to A4 PDF and browser print with your logo and details.",
  },
  {
    q: "Who can see my saved invoices and client records?",
    a: "Only you. All saved account data is protected by signed session authentication and scoped strictly to your user ID.",
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Clear answers about creating, customizing, and downloading invoices with InvoiceGen.
        </p>

        <div className="mt-10 space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="pti-card p-6">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">{item.q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.a}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/invoice-generator" className="pti-btn-primary">
            Create Free Invoice
          </Link>
          <Link href="/contact" className="pti-btn-secondary">
            Still have a question? Contact Us
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
