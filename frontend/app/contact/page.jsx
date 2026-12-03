import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import { Mail, MessageSquare } from "lucide-react";

export const metadata = {
  title: "Contact Us — InvoiceGen Support & Feedback",
  description:
    "Get in touch with InvoiceGen for product questions, bug reports, template feedback, or privacy requests.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Contact Us
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Have a question about templates, PDF formatting, or privacy? Send us a message using
            the form below.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="pti-card p-5">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-indigo-600" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    General &amp; Privacy Support
                  </div>
                  <div className="text-xs text-slate-500">
                    Use this form for bug reports, feedback, or data inquiries.
                  </div>
                </div>
              </div>
            </div>
            <div className="pti-card p-5">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Quick Answers
                  </div>
                  <div className="text-xs text-slate-500">
                    Check our{" "}
                    <Link href="/faq" className="font-medium text-indigo-600 underline">
                      FAQ
                    </Link>{" "}
                    or{" "}
                    <Link href="/privacy" className="font-medium text-indigo-600 underline">
                      Privacy Policy
                    </Link>{" "}
                    anytime.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pti-card p-6 md:col-span-7">
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
