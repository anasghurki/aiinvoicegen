import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="pti-card max-w-md p-8 text-center">
          <p className="font-mono text-sm font-bold text-indigo-600">404</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Page Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            The page you requested does not exist or may have moved.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/" className="pti-btn-primary">
              Go Home
            </Link>
            <Link href="/invoice-generator" className="pti-btn-secondary">
              Free Invoice Generator
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
