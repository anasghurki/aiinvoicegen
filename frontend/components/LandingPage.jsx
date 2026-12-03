"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  FileDown,
  LayoutTemplate,
  Users,
  Package,
  BarChart3,
  Check,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
  RotateCcw,
  Loader2,
  Briefcase,
  Building2,
  Palette,
  Feather,
  UserCheck,
  Layers,
  Crown,
  Flame,
  BookOpen,
  Minus,
  ChevronDown,
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
  EASE_PREMIUM,
} from "@/components/MotionPrimitives";
import {
  INVOICE_TEMPLATES,
  INVOICE_TEMPLATE_CATEGORIES,
} from "@/lib/api";
import { BLOG_POSTS } from "@/lib/blogPosts";

const DEMO_PROMPT =
  "Create a professional invoice for a web development project for Horizon Cloud Inc. — Full-Stack Next.js App ($4,200), UI/UX Design System ($1,800), 8% tax, Net 15.";

const PROCESSING_STEPS = [
  "Parsing client & billing terms",
  "Structuring itemized deliverables",
  "Calculating tax & balance due",
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "Write a Note, Get an Invoice",
    desc: "Paste a short summary of your work. Our AI fills in the client details, line items, prices, currency, and due date so you do not have to type everything twice.",
  },
  {
    icon: LayoutTemplate,
    title: "10 Distinct Invoice Layouts",
    desc: "Pick from Minimalist, Corporate, Creative Studio, Luxury, Classic, and more. Each template has its own structure, header style, and table design.",
  },
  {
    icon: FileDown,
    title: "Clean Multi-Page PDF Downloads",
    desc: "Export crisp A4 PDFs or print right from your browser. Your company logo, stamp, and signature stay sharp on every page.",
  },
  {
    icon: Users,
    title: "Saved Client Directory",
    desc: "Store client names, companies, and billing addresses once. Fill future invoices in one click and check each client's past invoices anytime.",
  },
  {
    icon: Package,
    title: "Reusable Products & Services",
    desc: "Keep a list of your regular services, hourly rates, and default tax percentages so repeat billing takes only a few seconds.",
  },
  {
    icon: BarChart3,
    title: "Clear Payment Tracking",
    desc: "See what is paid, unpaid, or overdue at a glance. Track monthly totals in your dashboard using your real saved invoices.",
  },
];

const TEMPLATE_META = {
  minimalist: { icon: Minus, badge: "Swiss Grid" },
  modern: { icon: Briefcase, badge: "Split Cards" },
  corporate: { icon: Building2, badge: "Executive Banner" },
  creative: { icon: Palette, badge: "Sidebar Split" },
  elegant: { icon: Feather, badge: "Editorial Serif" },
  freelancer: { icon: UserCheck, badge: "Hero Balance" },
  agency: { icon: Layers, badge: "Dark Asymmetric" },
  luxury: { icon: Crown, badge: "Double Frame" },
  bold: { icon: Flame, badge: "Oversized Type" },
  classic: { icon: BookOpen, badge: "Ledger Grid" },
};

/**
 * Distinct miniature layout wireframe thumbnail for each of the 10 templates.
 * Shows the actual structural composition (sidebar vs centered vs banner vs ledger).
 */
function TemplateThumbnail({ id }) {
  if (id === "creative") {
    return (
      <div className="flex h-36 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700">
        <div className="flex w-[32%] flex-col justify-between bg-violet-700 p-2.5">
          <div className="space-y-1.5">
            <div className="h-3 w-8 rounded bg-white/90" />
            <div className="h-1.5 w-10 rounded bg-violet-300/60" />
            <div className="h-1.5 w-8 rounded bg-violet-300/40" />
          </div>
          <div className="rounded bg-violet-900/80 p-1.5">
            <div className="h-1 w-6 rounded bg-violet-300/60" />
            <div className="mt-1 h-2 w-10 rounded bg-white" />
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-between p-3">
          <div className="flex justify-between">
            <div className="space-y-1">
              <div className="h-1.5 w-8 rounded bg-violet-400" />
              <div className="h-2.5 w-16 rounded bg-slate-800" />
            </div>
            <div className="h-3 w-12 rounded bg-violet-100" />
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded bg-violet-50" />
            <div className="h-1.5 w-full rounded bg-slate-100" />
            <div className="h-1.5 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="ml-auto h-3.5 w-16 rounded bg-violet-700" />
        </div>
      </div>
    );
  }

  if (id === "corporate") {
    return (
      <div className="flex h-36 w-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700">
        <div className="flex items-center justify-between bg-[#162d4c] px-3 py-2.5">
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 rounded bg-white" />
            <div className="h-2 w-14 rounded bg-white/90" />
          </div>
          <div className="h-2.5 w-10 rounded bg-sky-300/80" />
        </div>
        <div className="flex flex-1 flex-col justify-between p-3">
          <div className="grid grid-cols-3 gap-1.5 rounded bg-slate-50 p-1.5">
            <div className="h-3 rounded bg-slate-200/80" />
            <div className="h-3 rounded bg-slate-200/80" />
            <div className="h-3 rounded bg-slate-200/80" />
          </div>
          <div className="space-y-1">
            <div className="h-2 w-full bg-[#162d4c]" />
            <div className="h-1.5 w-full bg-slate-100" />
            <div className="h-1.5 w-full bg-white" />
          </div>
          <div className="ml-auto h-3 w-16 rounded bg-[#162d4c]" />
        </div>
      </div>
    );
  }

  if (id === "elegant") {
    return (
      <div className="flex h-36 w-full flex-col justify-between overflow-hidden rounded-lg border border-stone-200 bg-[#fcfaf6] p-3 shadow-sm">
        <div className="flex flex-col items-center border-b border-stone-300 pb-2">
          <div className="h-2.5 w-20 rounded bg-stone-800" />
          <div className="mt-1 h-1.5 w-14 rounded bg-amber-800/40" />
        </div>
        <div className="flex justify-between px-1">
          <div className="space-y-1">
            <div className="h-1.5 w-12 rounded bg-stone-600" />
            <div className="h-1 w-16 rounded bg-stone-300" />
          </div>
          <div className="space-y-1 text-right">
            <div className="ml-auto h-1.5 w-10 rounded bg-stone-400" />
            <div className="ml-auto h-1 w-12 rounded bg-stone-300" />
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 w-full border-y border-stone-300 bg-stone-100" />
          <div className="h-1.5 w-full bg-stone-200/50" />
        </div>
        <div className="ml-auto h-3 w-16 rounded bg-stone-900" />
      </div>
    );
  }

  if (id === "luxury") {
    return (
      <div className="flex h-36 w-full overflow-hidden rounded-lg bg-[#111111] p-2 shadow-sm">
        <div className="flex flex-1 flex-col justify-between border border-amber-500/60 bg-[#fffdf9] p-2.5">
          <div className="flex items-center justify-between border-b border-amber-700/30 pb-1.5">
            <div className="h-2.5 w-16 rounded bg-stone-900" />
            <div className="h-2 w-10 rounded bg-amber-600/80" />
          </div>
          <div className="space-y-1">
            <div className="h-2 w-full bg-stone-950" />
            <div className="h-1.5 w-full bg-amber-100/60" />
            <div className="h-1.5 w-3/4 bg-amber-50" />
          </div>
          <div className="ml-auto h-3 w-16 border border-amber-500 bg-stone-950" />
        </div>
      </div>
    );
  }

  if (id === "agency") {
    return (
      <div className="flex h-36 w-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700">
        <div className="flex items-end justify-between bg-zinc-950 px-3 py-3">
          <div>
            <div className="h-1.5 w-9 rounded bg-rose-500" />
            <div className="mt-1.5 h-2.5 w-16 rounded bg-white" />
          </div>
          <div className="h-2.5 w-12 rounded bg-rose-400/90" />
        </div>
        <div className="flex flex-1 flex-col justify-between p-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="h-2 rounded bg-zinc-200" />
            <div className="h-2 rounded bg-zinc-200" />
            <div className="h-2 rounded bg-zinc-200" />
          </div>
          <div className="space-y-1">
            <div className="h-2 w-full bg-zinc-900" />
            <div className="h-1.5 w-full bg-zinc-100" />
          </div>
          <div className="ml-auto h-3.5 w-16 border-l-2 border-rose-600 bg-zinc-950" />
        </div>
      </div>
    );
  }

  if (id === "freelancer") {
    return (
      <div className="flex h-36 w-full flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700">
        <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-2">
          <div className="space-y-1">
            <div className="h-1.5 w-10 rounded-full bg-emerald-600" />
            <div className="h-2 w-14 rounded bg-slate-800" />
          </div>
          <div className="rounded bg-white px-2 py-1 ring-1 ring-emerald-200">
            <div className="h-2.5 w-10 rounded bg-emerald-700" />
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 w-full rounded bg-emerald-700" />
          <div className="h-1.5 w-full rounded bg-slate-100" />
          <div className="h-1.5 w-5/6 rounded bg-slate-100" />
        </div>
        <div className="ml-auto h-3 w-16 rounded-md bg-emerald-600" />
      </div>
    );
  }

  if (id === "bold") {
    return (
      <div className="flex h-36 w-full flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700">
        <div className="flex items-end justify-between border-b-2 border-blue-600 pb-2">
          <div className="h-4 w-16 rounded bg-blue-600" />
          <div className="rounded bg-blue-600 px-2 py-1.5">
            <div className="h-2 w-10 rounded bg-white" />
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 w-full border-y border-blue-600 bg-blue-50" />
          <div className="h-1.5 w-full bg-slate-100" />
          <div className="h-1.5 w-4/5 bg-slate-100" />
        </div>
        <div className="ml-auto h-3.5 w-16 rounded bg-blue-600" />
      </div>
    );
  }

  if (id === "classic") {
    return (
      <div className="flex h-36 w-full flex-col justify-between overflow-hidden rounded-lg border-2 border-slate-800 bg-white p-2.5 shadow-sm">
        <div className="flex justify-between border-b-2 border-slate-800 pb-1.5">
          <div className="space-y-1">
            <div className="h-2.5 w-16 bg-slate-900" />
            <div className="h-1.5 w-12 bg-slate-300" />
          </div>
          <div className="w-16 border border-slate-400">
            <div className="h-2 bg-slate-900" />
            <div className="h-2 border-t border-slate-300 bg-slate-100" />
          </div>
        </div>
        <div className="grid grid-cols-4 border border-slate-300">
          <div className="col-span-2 h-2.5 border-r border-slate-300 bg-slate-200" />
          <div className="h-2.5 border-r border-slate-300 bg-slate-200" />
          <div className="h-2.5 bg-slate-200" />
          <div className="col-span-4 h-3 border-t border-slate-300 bg-white" />
        </div>
        <div className="ml-auto h-3 w-16 border-2 border-slate-900 bg-slate-100" />
      </div>
    );
  }

  if (id === "minimalist") {
    return (
      <div className="flex h-36 w-full flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-700">
        <div className="flex justify-between border-b border-slate-900 pb-2">
          <div className="h-2 w-16 rounded bg-slate-900" />
          <div className="h-2 w-10 rounded bg-slate-400" />
        </div>
        <div className="grid grid-cols-4 gap-1.5 border-b border-slate-200 pb-2">
          <div className="h-2 rounded bg-slate-200" />
          <div className="h-2 rounded bg-slate-200" />
          <div className="h-2 rounded bg-slate-200" />
          <div className="h-2 rounded bg-slate-900" />
        </div>
        <div className="space-y-1.5">
          <div className="h-1 w-full bg-slate-900" />
          <div className="h-1.5 w-full bg-slate-100" />
          <div className="h-1.5 w-3/4 bg-slate-100" />
        </div>
        <div className="ml-auto h-2.5 w-16 border-y border-slate-900" />
      </div>
    );
  }

  // Modern Business (default)
  return (
    <div className="flex h-36 w-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700">
      <div className="h-1.5 w-full bg-indigo-600" />
      <div className="flex flex-1 flex-col justify-between p-3">
        <div className="flex justify-between">
          <div className="space-y-1">
            <div className="h-2.5 w-16 rounded bg-slate-900" />
            <div className="h-1.5 w-12 rounded bg-slate-300" />
          </div>
          <div className="h-3 w-12 rounded bg-indigo-600" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="h-5 rounded bg-slate-100" />
          <div className="h-5 rounded bg-indigo-50" />
        </div>
        <div className="space-y-1">
          <div className="h-2 w-full rounded bg-indigo-50" />
          <div className="h-1.5 w-full rounded bg-slate-100" />
        </div>
        <div className="ml-auto h-3 w-16 rounded bg-indigo-600" />
      </div>
    </div>
  );
}

/**
 * Interactive Cinematic AI Invoice Generation Demo in Hero
 * Phases: typing -> processing -> generating (progressive reveal) -> complete -> loop
 */
function CinematicAiHeroDemo() {
  const [phase, setPhase] = useState("typing");
  const [typedLength, setTypedLength] = useState(0);
  const [procStep, setProcStep] = useState(0);
  const [revealStage, setRevealStage] = useState(0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const timers = [];

    const schedule = (fn, ms) => {
      const id = setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    // Reset state for new run asynchronously inside scheduled tick
    schedule(() => {
      setPhase("typing");
      setTypedLength(0);
      setProcStep(0);
      setRevealStage(0);
    }, 0);

    // Phase 1: Natural typing animation
    let charIdx = 0;
    const typeInterval = setInterval(() => {
      if (cancelled) return;
      charIdx += 2;
      if (charIdx >= DEMO_PROMPT.length) {
        setTypedLength(DEMO_PROMPT.length);
        clearInterval(typeInterval);

        // Phase 2: AI Processing
        schedule(() => {
          setPhase("processing");
          setProcStep(0);
        }, 350);
        schedule(() => setProcStep(1), 900);
        schedule(() => setProcStep(2), 1450);

        // Phase 3: Progressive Invoice Generation
        schedule(() => {
          setPhase("generating");
          setRevealStage(1); // Header & business info
        }, 2050);
        schedule(() => setRevealStage(2), 2450); // Client details
        schedule(() => setRevealStage(3), 2850); // Item 1
        schedule(() => setRevealStage(4), 3200); // Item 2
        schedule(() => setRevealStage(5), 3600); // Totals + Success
        schedule(() => setPhase("complete"), 3950);

        // Auto-replay after pause
        schedule(() => setRunId((r) => r + 1), 9500);
      } else {
        setTypedLength(charIdx);
      }
    }, 24);

    return () => {
      cancelled = true;
      clearInterval(typeInterval);
      timers.forEach(clearTimeout);
    };
  }, [runId]);

  const isTyping = phase === "typing";
  const isProcessing = phase === "processing";
  const showInvoice = phase === "generating" || phase === "complete";

  return (
    <div className="mx-auto mt-14 max-w-5xl">
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 p-2 shadow-2xl dark:border-slate-800">
        {/* Window Chrome */}
        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <span className="ml-3 font-mono text-[11px] text-slate-400">
              invoicegen / ai-studio
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-medium text-indigo-300 ring-1 ring-slate-800">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  phase === "complete" ? "bg-emerald-400" : "animate-pulse bg-indigo-400"
                }`}
              />
              {isTyping
                ? "Typing prompt..."
                : isProcessing
                ? "AI extracting details..."
                : phase === "complete"
                ? "Invoice ready"
                : "Generating layout..."}
            </span>
            <button
              type="button"
              onClick={() => setRunId((r) => r + 1)}
              title="Replay AI Demo"
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" /> Replay
            </button>
          </div>
        </div>

        {/* Main Studio Surface */}
        <div className="grid gap-5 rounded-xl bg-slate-50 p-5 text-slate-900 dark:bg-slate-900 dark:text-slate-100 md:grid-cols-12 md:p-6">
          {/* Left Panel: AI Prompt Composer & Processing Steps */}
          <div className="flex flex-col justify-between space-y-4 md:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <Sparkles className="h-3.5 w-3.5" /> AI Prompt Input
                </span>
                <span className="font-mono text-[10px] text-slate-400">Smart AI Engine</span>
              </div>

              <div className="min-h-[96px] rounded-lg border border-slate-200/80 bg-slate-50/80 p-3 text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {DEMO_PROMPT.slice(0, typedLength)}
                {isTyping && (
                  <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-indigo-600 align-middle" />
                )}
              </div>

              {/* Processing Indicator */}
              <div className="mt-3 space-y-1.5">
                {PROCESSING_STEPS.map((step, i) => {
                  const done = showInvoice || (isProcessing && procStep > i);
                  const active = isProcessing && procStep === i;
                  return (
                    <div
                      key={step}
                      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] transition-colors ${
                        done
                          ? "bg-emerald-50/80 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : active
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                          : "text-slate-400"
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : active ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-600" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                      )}
                      <span className="font-medium">{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Action CTA inside Demo */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950">
              <span className="text-slate-500">Want to try with your own prompt?</span>
              <Link
                href="/ai-invoice-generator"
                className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Open Studio →
              </Link>
            </div>
          </div>

          {/* Right Panel: Progressive Live Generated Invoice */}
          <div className="md:col-span-7">
            <div className="relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm">
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#00A3FF] to-[#0052FF]" />

              {!showInvoice ? (
                <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    {isProcessing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    {isProcessing
                      ? "Structuring your invoice..."
                      : "Listening to your prompt..."}
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-400">
                    AI extracts business info, client billing details, line items, and tax totals automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 pt-1">
                  {/* Stage 1: Business Header */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EASE_PREMIUM }}
                    className="flex items-start justify-between border-b border-slate-200 pb-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        Northstar Digital Studio
                      </div>
                      <div className="text-[11px] text-slate-500">
                        San Francisco, CA • billing@northstar.co
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-extrabold tracking-tight text-indigo-600">
                        INVOICE
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-500">
                        #INV-2026-0842
                      </div>
                    </div>
                  </motion.div>

                  {/* Stage 2: Client Details */}
                  {revealStage >= 2 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Bill To
                        </span>
                        <div className="font-semibold text-slate-900">Horizon Cloud Inc.</div>
                      </div>
                      <div className="text-right text-[11px] text-slate-600">
                        <div>Terms: <strong className="text-slate-900">Net 15</strong></div>
                        <div>Currency: <strong className="text-slate-900">USD ($)</strong></div>
                      </div>
                    </motion.div>
                  )}

                  {/* Stage 3 & 4: Progressive Line Items */}
                  <div className="space-y-2 text-xs">
                    {revealStage >= 3 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                        className="flex items-center justify-between border-b border-slate-100 pb-2"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">
                            Full-Stack Next.js Web Application
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Architecture, API integration &amp; deployment · Qty 1
                          </div>
                        </div>
                        <span className="font-semibold tabular-nums text-slate-900">$4,200.00</span>
                      </motion.div>
                    )}

                    {revealStage >= 4 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                        className="flex items-center justify-between border-b border-slate-100 pb-2"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">UI/UX Design System</div>
                          <div className="text-[11px] text-slate-500">
                            Responsive component library &amp; prototypes · Qty 1
                          </div>
                        </div>
                        <span className="font-semibold tabular-nums text-slate-900">$1,800.00</span>
                      </motion.div>
                    )}
                  </div>

                  {/* Stage 5: Totals + Subtle Success Pill */}
                  {revealStage >= 5 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: EASE_PREMIUM }}
                      className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-end"
                    >
                      <AnimatePresence>
                        {phase === "complete" && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                            className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            Generated &amp; Ready for PDF
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="ml-auto w-full max-w-[210px] space-y-1 text-xs">
                        <div className="flex justify-between text-slate-500">
                          <span>Subtotal</span>
                          <span className="tabular-nums text-slate-800">$6,000.00</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>Tax (8%)</span>
                          <span className="tabular-nums text-slate-800">$480.00</span>
                        </div>
                        <div className="flex justify-between rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white">
                          <span>Total Due</span>
                          <span className="tabular-nums">$6,480.00</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const HERO_PARTICLES = [
  { left: "6%", top: "14%", size: 6, dur: 6.5, delay: 0, color: "bg-[#00A3FF]/45" },
  { left: "14%", top: "42%", size: 4, dur: 5.8, delay: 0.6, color: "bg-[#0066FF]/35" },
  { left: "22%", top: "22%", size: 8, dur: 7.2, delay: 1.1, color: "bg-[#00A3FF]/30" },
  { left: "31%", top: "68%", size: 5, dur: 6.0, delay: 0.3, color: "bg-[#0066FF]/40" },
  { left: "44%", top: "12%", size: 4, dur: 5.5, delay: 0.9, color: "bg-[#00A3FF]/45" },
  { left: "58%", top: "18%", size: 7, dur: 7.5, delay: 0.4, color: "bg-[#0066FF]/30" },
  { left: "69%", top: "58%", size: 5, dur: 6.2, delay: 1.4, color: "bg-[#00A3FF]/40" },
  { left: "78%", top: "20%", size: 6, dur: 6.8, delay: 0.2, color: "bg-[#0066FF]/35" },
  { left: "86%", top: "44%", size: 8, dur: 7.0, delay: 0.8, color: "bg-[#00A3FF]/30" },
  { left: "92%", top: "16%", size: 4, dur: 5.4, delay: 1.2, color: "bg-[#0066FF]/45" },
  { left: "11%", top: "78%", size: 6, dur: 6.6, delay: 0.5, color: "bg-[#00A3FF]/35" },
  { left: "89%", top: "76%", size: 5, dur: 6.1, delay: 1.0, color: "bg-[#0066FF]/35" },
];

function HeroParticles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle radial glow matching InvoiceGen logo blues */}
      <div className="absolute left-1/2 top-0 h-[420px] w-[780px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-gradient-to-b from-[#00A3FF]/15 via-[#0066FF]/10 to-transparent blur-3xl dark:from-[#00A3FF]/15 dark:via-[#0066FF]/10" />
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(0, 102, 255, 0.14) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />
      {HERO_PARTICLES.map((p, idx) => (
        <motion.span
          key={idx}
          style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
          animate={{ y: [0, -16, 0], opacity: [0.35, 0.9, 0.35] }}
          transition={{
            duration: p.dur,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-full ${p.color}`}
        />
      ))}
    </div>
  );
}

const LANDING_FAQS = [
  {
    q: "Is InvoiceGen completely free to use?",
    a: "Yes. You can create invoices, pick any of the 10 templates, use AI drafting tools, and download unlimited A4 PDFs without subscriptions, watermarks, or paid plans.",
  },
  {
    q: "Can I create and download a PDF invoice without signing up?",
    a: "Yes. Open the Free Invoice Generator directly to enter your details and download a PDF immediately. Creating a free account unlocks your dashboard, saved clients, reusable products, and AI tools.",
  },
  {
    q: "How does the AI Invoice Generator help?",
    a: "Paste a short note about your project, client, and prices. Our AI fills in the invoice fields, polishes item descriptions, and drafts payment terms so you only need to review and save.",
  },
  {
    q: "Which currencies and tax IDs are supported?",
    a: "InvoiceGen supports over 160 ISO 4217 currencies (including USD, EUR, GBP, PKR, INR, AED, SAR, JPY, and KWD) with proper decimal formatting, plus EIN, VAT, and GST tax fields.",
  },
  {
    q: "Are my saved invoices and client details private?",
    a: "Yes. Your account is protected by signed authentication tokens and every invoice, client, and product record is strictly isolated to your user account.",
  },
];

export default function LandingPage() {
  const [tplCategory, setTplCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);

  const visibleTemplates =
    tplCategory === "All"
      ? INVOICE_TEMPLATES
      : INVOICE_TEMPLATES.filter((t) => t.category === tplCategory);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
        <HeroParticles />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_PREMIUM }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Free AI-Powered Invoice Generator • 10 Templates • 160+ Currencies
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Free AI Invoice Generator for Fast, Clean PDF Billing.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
              Create invoices online for free with InvoiceGen—an AI-powered invoice generator built
              for freelancers and small businesses. Write a quick note to let AI draft your invoice,
              or fill out the form yourself with automatic tax math and instant PDF downloads.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/invoice-generator"
                className="group inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                Create Free Invoice
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/signup"
                className="pti-btn-secondary rounded-xl px-6 py-3 text-sm"
              >
                Get Started Free
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" /> 100% free — no subscriptions
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Full dashboard &amp; AI tools included
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-emerald-600" /> 160+ ISO 4217 currencies
              </span>
            </div>
          </motion.div>

          {/* Cinematic AI Invoice Generation Demo */}
          <CinematicAiHeroDemo />
        </div>
      </section>

      {/* Non-intrusive Homepage Banner AdSlot */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <AdSlot slot="home-banner" />
      </div>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built for clear, accurate billing
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Practical tools for freelancers, small businesses, and agencies—without complicated menus or paywalls.
            </p>
          </div>
        </ScrollReveal>

        <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <StaggerItem key={f.title}>
                <div className="pti-card group h-full p-6 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md dark:hover:border-indigo-900">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-900 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-100">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {f.desc}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* Visual Invoice Templates Showcase (Wireframe Thumbnails + Icons + Categories) */}
      <section className="border-y border-slate-200/80 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  10 Free Invoice Templates
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Choose a layout that fits your business. Every template supports custom logos, world currencies, and crisp A4 PDF downloads.
                </p>
              </div>
              <Link href="/templates" className="pti-btn-secondary">
                Explore Full Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {INVOICE_TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTplCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    tplCategory === cat
                      ? "bg-slate-900 text-white shadow-sm dark:bg-indigo-600"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </ScrollReveal>

          <motion.div
            layout
            className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5"
          >
            <AnimatePresence mode="popLayout">
              {visibleTemplates.map((tpl) => {
                const meta = TEMPLATE_META[tpl.id] || { icon: LayoutTemplate, badge: tpl.category };
                const Icon = meta.icon;
                return (
                  <motion.div
                    key={tpl.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: EASE_PREMIUM }}
                  >
                    <Link
                      href={`/invoice-generator?template=${tpl.id}`}
                      className="pti-card group flex h-full flex-col overflow-hidden p-3 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg dark:hover:border-indigo-800"
                    >
                      <div className="transition-transform duration-300 group-hover:scale-[1.02]">
                        <TemplateThumbnail id={tpl.id} />
                      </div>
                      <div className="mt-3 flex flex-1 flex-col justify-between px-1 pb-1">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                              <Icon className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-600" />
                              {tpl.name}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                            {tpl.tagline}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                          <span>{meta.badge}</span>
                          <span className="text-indigo-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-indigo-400">
                            Use →
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>

          <div className="mt-8 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-4 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>New templates coming soon — stay with us!</span>
            </div>
          </div>
        </div>
      </section>

      {/* Invoicing Guides / Blog */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Invoicing Guides &amp; Best Practices
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Practical playbooks for freelancers and finance teams.
              </p>
            </div>
            <Link
              href="/blog"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              View all articles →
            </Link>
          </div>
        </ScrollReveal>

        <StaggerContainer className="mt-8 grid gap-6 md:grid-cols-3">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <StaggerItem key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="pti-card group flex h-full flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {post.category}
                  </span>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {post.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                  <span>{post.readTime}</span>
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">Read →</span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Clean Interactive FAQ Section */}
      <section className="border-t border-slate-200/80 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Frequently Asked Questions
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Quick answers about creating free PDF invoices, AI drafting, and world currencies.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 space-y-3">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="pti-card overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="font-display text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-indigo-600" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/faq"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              View all FAQs →
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-slate-200/80 bg-[#04102B] py-20 text-white dark:border-slate-800">
        <ScrollReveal>
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to send your next invoice in 30 seconds?
            </h2>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              100% free for everyone—no subscriptions, no paywalls, full access to AI tools, all 10 templates, and PDF downloads.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/invoice-generator"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
              >
                Create Free Invoice
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
