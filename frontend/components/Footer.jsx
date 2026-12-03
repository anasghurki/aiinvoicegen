"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import InvoiceGenLogo from "@/components/InvoiceGenLogo";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="no-print border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Top Row: Brand + Newsletter */}
        <div className="grid gap-10 border-b border-slate-200/80 pb-12 dark:border-slate-800 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/">
              <InvoiceGenLogo />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              AI-powered invoicing platform for freelancers, studios, and global businesses.
              Create, customize, and export compliant PDF invoices in seconds.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All invoicing &amp; PDF systems operational
            </div>
          </div>

          <div className="lg:col-span-7 lg:flex lg:justify-end">
            <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/60">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Get invoicing tips &amp; template releases
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Occasional product updates and practical billing guides. Unsubscribe anytime.
              </p>
              {subscribed ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Subscribed! We&apos;ll keep you posted.
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="pti-input flex-1 bg-white text-xs dark:bg-slate-950"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                  >
                    Subscribe <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Columns */}
        <div className="grid grid-cols-2 gap-8 py-12 sm:grid-cols-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/invoice-generator" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Free Invoice Generator</Link></li>
              <li><Link href="/ai-invoice-generator" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">AI Invoice Generator</Link></li>
              <li><Link href="/templates" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Invoice Templates</Link></li>
              <li><Link href="/features" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Features</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/blog" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Invoicing Blog</Link></li>
              <li><Link href="/blog/how-to-create-a-professional-invoice" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">How to Invoice</Link></li>
              <li><Link href="/blog/invoice-vs-receipt" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Invoice vs Receipt</Link></li>
              <li><Link href="/blog/how-to-calculate-invoice-tax" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Tax Calculation Guide</Link></li>
              <li><Link href="/faq" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/about" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">About Us</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Contact</Link></li>
              <li><Link href="/login" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Sign In</Link></li>
              <li><Link href="/signup" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/privacy" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Privacy Policy</Link></li>
              <li><Link href="/terms" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Terms &amp; Conditions</Link></li>
              <li><Link href="/cookies" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Cookie Policy</Link></li>
              <li><Link href="/disclaimer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright + Social */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} InvoiceGen. All rights reserved.</p>

          <div className="flex items-center gap-3">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X (Twitter)"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
