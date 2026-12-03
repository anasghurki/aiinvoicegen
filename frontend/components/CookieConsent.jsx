"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

const CONSENT_KEY = "invoicegen_cookie_consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const existing = localStorage.getItem(CONSENT_KEY);
        if (!existing) setVisible(true);
      } catch {
        setVisible(true);
      }
    }, 300);
    return () => clearTimeout(t);
  }, []);

  const choose = (value) => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="no-print fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <div className="flex items-start gap-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Cookie className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <p>
          InvoiceGen uses essential browser storage for authentication and preferences, plus optional
          advertising cookies when enabled. Read our{" "}
          <Link href="/cookies" className="font-semibold text-indigo-600 underline">
            Cookie Policy
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-semibold text-indigo-600 underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
      <div className="mt-3 flex shrink-0 items-center gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => choose("essential")}
          className="pti-btn-secondary px-3 py-1.5 text-xs"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="pti-btn-primary px-3 py-1.5 text-xs"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
