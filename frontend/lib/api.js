import { ALL_CURRENCIES, formatCurrencyAmount, getCurrencyInfo } from "./currencies.js";

export function getApiBase() {
  if (typeof window === "undefined") {
    return process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  }
  if (
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
    window.location.port === "5173"
  ) {
    return "http://localhost:4000";
  }
  // Same-origin routing via Vercel Services rewrites (/api/*, /uploads/*)
  return "";
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "";

export const CURRENCIES = ALL_CURRENCIES;
export { getCurrencyInfo };

export const PAYMENT_TERMS = [
  "Due on Receipt",
  "Net 7",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
];

export const INVOICE_TEMPLATE_CATEGORIES = [
  "All",
  "Minimal",
  "Business",
  "Creative",
  "Luxury",
];

export const INVOICE_TEMPLATES = [
  {
    id: "minimalist",
    name: "Minimalist",
    category: "Minimal",
    tagline: "Swiss whitespace, hairline rules, and ultra-clean mono numerals",
    accent: "#0f172a",
  },
  {
    id: "modern",
    name: "Modern Business",
    category: "Business",
    tagline: "Top indigo accent bar, structured metadata cards, crisp hierarchy",
    accent: "#4f46e5",
  },
  {
    id: "corporate",
    name: "Corporate",
    category: "Business",
    tagline: "Full-bleed navy executive banner with formal boxed summary grid",
    accent: "#1e3a5f",
  },
  {
    id: "creative",
    name: "Creative Studio",
    category: "Creative",
    tagline: "Left vertical violet sidebar with bold studio typography",
    accent: "#7c3aed",
  },
  {
    id: "elegant",
    name: "Elegant",
    category: "Luxury",
    tagline: "Centered editorial serif header on warm alabaster paper",
    accent: "#92400e",
  },
  {
    id: "freelancer",
    name: "Freelancer",
    category: "Minimal",
    tagline: "Friendly emerald pill badges, compact layout for solo pros",
    accent: "#059669",
  },
  {
    id: "agency",
    name: "Agency",
    category: "Creative",
    tagline: "Dark charcoal split-header with high-contrast coral accents",
    accent: "#e11d48",
  },
  {
    id: "luxury",
    name: "Luxury",
    category: "Luxury",
    tagline: "Obsidian & champagne gold double-framed prestige layout",
    accent: "#b45309",
  },
  {
    id: "bold",
    name: "Bold Modern",
    category: "Creative",
    tagline: "Oversized geometric typography with vibrant cobalt total block",
    accent: "#2563eb",
  },
  {
    id: "classic",
    name: "Classic",
    category: "Business",
    tagline: "Traditional bordered accounting ledger with signature block",
    accent: "#334155",
  },
];

export function round2(n) {
  return Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
}

export function sanitizeNonNegative(val, fallback = 0) {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

export function computeInvoiceTotals(items = [], options = {}) {
  const safe = Array.isArray(items) ? items.filter(Boolean) : [];
  const taxPercent = sanitizeNonNegative(options.taxPercent ?? 0, 0);
  const discountType = options.discountType === "fixed" ? "fixed" : "percent";
  const discountValue = sanitizeNonNegative(options.discountValue ?? 0, 0);
  const shipping = sanitizeNonNegative(options.shipping ?? 0, 0);
  const amountPaid = sanitizeNonNegative(options.amountPaid ?? 0, 0);

  let subtotal = 0;
  let itemTaxTotal = 0;

  for (const item of safe) {
    const qty = sanitizeNonNegative(item.qty ?? 1, 0);
    const unitPrice = sanitizeNonNegative(item.unitPrice ?? 0, 0);
    const itemDiscountPct = Math.min(100, sanitizeNonNegative(item.discount ?? 0, 0));
    const itemTaxPct = sanitizeNonNegative(item.taxPercent ?? 0, 0);

    const lineGross = qty * unitPrice;
    const lineAfterDiscount = lineGross - (lineGross * itemDiscountPct) / 100;
    subtotal += lineAfterDiscount;
    if (itemTaxPct > 0) {
      itemTaxTotal += (lineAfterDiscount * itemTaxPct) / 100;
    }
  }

  subtotal = round2(subtotal);

  const discountAmount = round2(
    discountType === "fixed"
      ? Math.min(subtotal, discountValue)
      : (subtotal * Math.min(100, discountValue)) / 100
  );

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const invoiceLevelTax = (taxableBase * taxPercent) / 100;
  const tax = round2(invoiceLevelTax + itemTaxTotal);
  const total = round2(Math.max(0, taxableBase + tax + shipping));
  const balanceDue = round2(Math.max(0, total - amountPaid));

  return {
    subtotal,
    discountAmount,
    tax,
    shipping: round2(shipping),
    total,
    amountPaid: round2(amountPaid),
    balanceDue,
  };
}

export function computeLineTotal(item = {}) {
  const qty = sanitizeNonNegative(item.qty ?? 0, 0);
  const unitPrice = sanitizeNonNegative(item.unitPrice ?? 0, 0);
  const discPct = Math.min(100, sanitizeNonNegative(item.discount ?? 0, 0));
  const taxPct = sanitizeNonNegative(item.taxPercent ?? 0, 0);
  const gross = qty * unitPrice;
  const afterDisc = gross - (gross * discPct) / 100;
  return round2(afterDisc + (afterDisc * taxPct) / 100);
}

export function formatCurrency(amount = 0, currency = "USD") {
  return formatCurrencyAmount(amount, currency);
}

export function formatDate(dateInput) {
  if (!dateInput) return "—";
  const str = String(dateInput);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (match) {
    const [, y, m, d] = match;
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    return `${months[Number(m) - 1] || m} ${Number(d)}, ${y}`;
  }
  const date = dateInput instanceof Date ? dateInput : new Date(str);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function resolveImageUrl(url) {
  if (!url) return null;
  const s = String(url).trim();
  if (!s) return null;
  if (s.startsWith("data:") || s.startsWith("blob:")) return s;
  const base = getApiBase();
  if (/^https?:\/\//i.test(s)) {
    try {
      const parsed = new URL(s);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        return `${base}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return parsed.href;
    } catch {
      return s;
    }
  }
  return `${base}/${s.replace(/^\/+/, "")}`;
}

export function getEffectiveStatus(inv) {
  const raw = String(inv?.status || "draft").toLowerCase();
  if (raw === "paid" || raw === "draft") return raw;
  if (inv?.dueDate) {
    const today = new Date().toISOString().slice(0, 10);
    if (String(inv.dueDate) < today) return "overdue";
  }
  return raw;
}

export async function apiFetch(path, { method = "GET", body, token, isFormData = false } = {}) {
  const headers = { Accept: "application/json" };
  if (!isFormData && body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });
  const text = await res.text().catch(() => "");
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  if (!res.ok) {
    const msg =
      (json &&
        (json.detail && json.detail !== json.message
          ? `${json.message} (${json.detail})`
          : json.message || json.detail)) ||
      text ||
      `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json;
}
