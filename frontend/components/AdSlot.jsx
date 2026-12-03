"use client";

import React, { useEffect, useRef } from "react";
import { ADS_CONFIG } from "@/lib/adsConfig";

/**
 * Reusable AdSlot component supporting both Google AdSense and Adsterra.
 * - Never renders inside invoice previews or print/PDF output (`no-print`).
 * - Fixed min-height prevents Cumulative Layout Shift (CLS).
 * - Gracefully collapses when ads are disabled and placeholders are turned off.
 */
export default function AdSlot({ slot = "home-banner", className = "" }) {
  const containerRef = useRef(null);
  const config = ADS_CONFIG.slots[slot];

  const useAdsense =
    ADS_CONFIG.enabled &&
    Boolean(ADS_CONFIG.adsenseClient && config?.adsenseSlot) &&
    (ADS_CONFIG.provider === "adsense" || ADS_CONFIG.provider === "auto");

  const useAdsterra =
    !useAdsense &&
    ADS_CONFIG.enabled &&
    Boolean(config?.scriptSrc);

  useEffect(() => {
    if (!useAdsterra || !containerRef.current || !config?.scriptSrc) return;
    const el = containerRef.current;
    el.innerHTML = "";
    const script = document.createElement("script");
    script.src = config.scriptSrc;
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    el.appendChild(script);
    return () => {
      el.innerHTML = "";
    };
  }, [useAdsterra, config]);

  useEffect(() => {
    if (!useAdsense || typeof window === "undefined") return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ignore if adblock or script not yet loaded */
    }
  }, [useAdsense]);

  if (!config) return null;

  if (useAdsense) {
    return (
      <aside
        aria-label="Advertisement"
        className={`no-print mx-auto flex w-full max-w-[760px] flex-col items-center justify-center overflow-hidden ${className}`}
      >
        <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
          Advertisement
        </span>
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block", minHeight: config.height }}
          data-ad-client={ADS_CONFIG.adsenseClient}
          data-ad-slot={config.adsenseSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  if (useAdsterra) {
    return (
      <aside
        aria-label="Advertisement"
        className={`no-print mx-auto flex w-full max-w-[760px] flex-col items-center justify-center overflow-hidden ${className}`}
      >
        <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
          Advertisement
        </span>
        <div
          ref={containerRef}
          id={config.containerId || undefined}
          style={{ minHeight: config.height }}
          className="flex w-full items-center justify-center rounded-lg bg-slate-100/60 dark:bg-slate-900/60"
        />
      </aside>
    );
  }

  // Render nothing unless ads are explicitly enabled and configured via env vars
  return null;
}
