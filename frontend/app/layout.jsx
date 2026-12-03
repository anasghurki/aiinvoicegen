import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { MotionProvider } from "@/components/MotionPrimitives";
import CookieConsent from "@/components/CookieConsent";
import AnalyticsScripts from "@/components/AnalyticsScripts";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://invoicegen.app";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "InvoiceGen – Free AI-Powered Invoice Generator",
    template: "%s | InvoiceGen",
  },
  description:
    "Create invoice online free with InvoiceGen—a fast, free AI-powered invoice generator and PDF invoice maker with 10 templates and 160+ worldwide currencies.",
  keywords: [
    "Free Invoice Generator",
    "AI Invoice Generator",
    "Free Online Invoice Generator",
    "AI-Powered Invoice Generator",
    "Create Invoice Online Free",
    "Free PDF Invoice Generator",
    "Online Invoice Maker",
    "Professional Invoice Generator",
    "AI Invoice Maker",
  ],
  authors: [{ name: "InvoiceGen" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "InvoiceGen",
    title: "InvoiceGen – Free AI-Powered Invoice Generator",
    description:
      "Generate professional PDF invoices online free. 10 distinct templates, 160+ ISO 4217 currencies, automatic tax & discount math.",
  },
  twitter: {
    card: "summary_large_image",
    title: "InvoiceGen – Free AI-Powered Invoice Generator",
    description:
      "Create and download professional PDF invoices in seconds for free.",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body
        className="font-sans antialiased bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 selection:bg-indigo-100 selection:text-indigo-900"
        suppressHydrationWarning
      >
        <MotionProvider>
          <ThemeProvider>
            <AuthProvider>
              {children}
              <CookieConsent />
              <AnalyticsScripts />
              <Analytics />
            </AuthProvider>
          </ThemeProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
