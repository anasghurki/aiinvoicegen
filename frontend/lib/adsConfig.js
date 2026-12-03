/**
 * Advertising Configuration (Google AdSense & Adsterra Ready)
 *
 * Configure via environment variables in frontend/.env.local (never hardcode publisher IDs):
 * - NEXT_PUBLIC_ADS_ENABLED=true
 * - NEXT_PUBLIC_ADS_PROVIDER=adsense | adsterra (defaults to auto-detect)
 * - NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
 * - NEXT_PUBLIC_ADSTERRA_HOME_BANNER_SRC=...
 */

export const ADS_CONFIG = {
  enabled: process.env.NEXT_PUBLIC_ADS_ENABLED === "true",
  provider: process.env.NEXT_PUBLIC_ADS_PROVIDER || "auto",
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "",
  showPlaceholders: process.env.NEXT_PUBLIC_ADS_PLACEHOLDERS !== "false",
  slots: {
    "home-banner": {
      label: "Homepage Banner",
      width: 728,
      height: 90,
      adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT || "",
      scriptSrc: process.env.NEXT_PUBLIC_ADSTERRA_HOME_BANNER_SRC || "",
      containerId: process.env.NEXT_PUBLIC_ADSTERRA_HOME_BANNER_ID || "",
    },
    "generator-banner": {
      label: "Invoice Generator Banner",
      width: 728,
      height: 90,
      adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_GENERATOR_SLOT || "",
      scriptSrc: process.env.NEXT_PUBLIC_ADSTERRA_GENERATOR_SRC || "",
      containerId: process.env.NEXT_PUBLIC_ADSTERRA_GENERATOR_ID || "",
    },
    "dashboard-banner": {
      label: "Dashboard Banner",
      width: 728,
      height: 90,
      adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_DASHBOARD_SLOT || "",
      scriptSrc: process.env.NEXT_PUBLIC_ADSTERRA_DASHBOARD_SRC || "",
      containerId: process.env.NEXT_PUBLIC_ADSTERRA_DASHBOARD_ID || "",
    },
    "blog-inline": {
      label: "Article Content Banner",
      width: 728,
      height: 90,
      adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_BLOG_SLOT || "",
      scriptSrc: process.env.NEXT_PUBLIC_ADSTERRA_BLOG_SRC || "",
      containerId: process.env.NEXT_PUBLIC_ADSTERRA_BLOG_ID || "",
    },
  },
};
