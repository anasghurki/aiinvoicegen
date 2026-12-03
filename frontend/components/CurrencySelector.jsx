"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import {
  ALL_CURRENCIES,
  POPULAR_CURRENCY_CODES,
  getCurrencyInfo,
} from "@/lib/currencies";

/**
 * Searchable Worldwide ISO 4217 Currency Selector
 * Supports all 156+ active ISO 4217 currencies with flags, ISO codes, names, and symbols.
 */
export default function CurrencySelector({
  value = "USD",
  onChange,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selected = getCurrencyInfo(value);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleKey);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const { popular, filtered } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const pop = POPULAR_CURRENCY_CODES.map((c) => getCurrencyInfo(c));
      return { popular: pop, filtered: ALL_CURRENCIES };
    }
    const matches = ALL_CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
    return { popular: [], filtered: matches };
  }, [query]);

  const selectCode = (code) => {
    onChange?.(code);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="pti-input flex items-center justify-between gap-2 text-left"
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <span className="text-base leading-none">{selected.flag}</span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {selected.code}
          </span>
          <span className="truncate text-xs text-slate-500 dark:text-slate-400">
            {selected.symbol} · {selected.name}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 min-w-[280px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="border-b border-slate-100 p-2 dark:border-slate-800">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 150+ currencies (USD, PKR, EUR, JPY...)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5">
            {popular.length > 0 && (
              <div className="mb-1.5">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Popular Currencies
                </div>
                {popular.map((c) => {
                  const active = c.code === selected.code;
                  return (
                    <button
                      key={`pop-${c.code}`}
                      type="button"
                      onClick={() => selectCode(c.code)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        active
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="text-sm">{c.flag}</span>
                        <span className="font-semibold">{c.code}</span>
                        <span className="truncate text-slate-500 dark:text-slate-400">
                          {c.name}
                        </span>
                      </span>
                      <span className="ml-2 flex shrink-0 items-center gap-1.5">
                        <span className="font-mono text-[11px] text-slate-400">
                          {c.symbol}
                        </span>
                        {active && <Check className="h-3.5 w-3.5 text-indigo-600" />}
                      </span>
                    </button>
                  );
                })}
                <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  All ISO 4217 Currencies ({ALL_CURRENCIES.length})
                </div>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No currencies match &ldquo;{query}&rdquo;
              </div>
            ) : (
              filtered.map((c) => {
                const active = c.code === selected.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => selectCode(c.code)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="text-sm">{c.flag}</span>
                      <span className="font-semibold">{c.code}</span>
                      <span className="truncate text-slate-500 dark:text-slate-400">
                        {c.name}
                      </span>
                    </span>
                    <span className="ml-2 flex shrink-0 items-center gap-1.5">
                      <span className="font-mono text-[11px] text-slate-400">
                        {c.symbol}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-indigo-600" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
