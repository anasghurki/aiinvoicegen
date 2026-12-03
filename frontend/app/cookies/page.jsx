import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Cookie Policy — InvoiceGen",
  description:
    "Understand how InvoiceGen uses essential browser storage, authentication tokens, and optional advertising cookies.",
  alternates: { canonical: "/cookies" },
};

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Cookie Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              1. What Are Cookies &amp; Local Storage?
            </h2>
            <p className="mt-2">
              Cookies and browser local storage are small pieces of data saved on your device to
              keep web applications working reliably and remember your preferences across visits.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              2. Essential Storage We Use
            </h2>
            <p className="mt-2">
              InvoiceGen uses browser storage strictly for essential functionality: maintaining your
              signed-in session token, preserving unsaved navigation state between invoice editing
              and previewing, remembering your light/dark theme preference, and storing your cookie
              consent selection.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              3. Advertising Cookies (Google AdSense &amp; Adsterra)
            </h2>
            <p className="mt-2">
              To keep InvoiceGen 100% free, we may display non-intrusive advertisements on public
              pages and content layouts (never inside invoice previews or PDF exports). When ads
              are active and you accept cookies, advertising partners such as Google AdSense or
              Adsterra may set cookies to serve and measure ads.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              4. Managing Your Preferences
            </h2>
            <p className="mt-2">
              You can choose &ldquo;Essential Only&rdquo; on our cookie consent banner, clear
              browser storage at any time, or block third-party cookies in your browser settings.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
