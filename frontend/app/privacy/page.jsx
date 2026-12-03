import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy — InvoiceGen",
  description:
    "Learn how InvoiceGen collects, stores, and protects your account, invoice, client, and AI-assisted data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              1. Information You Provide
            </h2>
            <p className="mt-2">
              If you use the public Free Invoice Generator without signing in, your invoice fields
              and generated PDFs are processed directly in your browser. When you create an
              account, we store your name, email address, securely hashed password, and the business
              profiles, clients, products, and invoices you choose to save.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              2. AI-Assisted Invoice Processing
            </h2>
            <p className="mt-2">
              When you use optional AI features (such as Smart Invoice Generation, Description
              Writer, or Payment Terms Generation), the text prompt you submit is transmitted over
              encrypted HTTPS to our backend server and processed via a third-party AI API solely
              to generate your requested invoice text. Do not submit sensitive payment card numbers
              or confidential secrets inside AI prompts.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              3. Cookies, Local Storage &amp; Advertising
            </h2>
            <p className="mt-2">
              InvoiceGen uses browser local storage and essential session tokens to keep you signed
              in and remember your light/dark theme and cookie consent preferences. When
              advertising is enabled, third-party ad networks (such as Google AdSense or Adsterra)
              may use cookies or device identifiers in accordance with your consent choices and
              their own privacy policies.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              4. Data Isolation &amp; Security
            </h2>
            <p className="mt-2">
              All authenticated API endpoints verify signed session tokens and scope database
              queries to your account ID so other users cannot view, edit, or delete your records.
              We never sell your personal or invoice data.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              5. Your Choices &amp; Contact
            </h2>
            <p className="mt-2">
              You can edit or delete your invoices, clients, products, and business profile at any
              time from your dashboard. For privacy inquiries, please reach out via our Contact Us
              page.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
