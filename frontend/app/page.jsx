import React from "react";
import Navbar from "@/components/Navbar";
import LandingPage from "@/components/LandingPage";
import Footer from "@/components/Footer";

export const metadata = {
  title: "InvoiceGen – Free AI Invoice Generator & Online Invoice Maker",
  description:
    "Create and download clean PDF invoices in seconds with InvoiceGen. A free AI invoice generator with 10 distinct templates, 160+ world currencies, and automatic tax math.",
  alternates: { canonical: "/" },
  verification: {
    google: "DTL33e4_tU4impT_afsCMWBNn9HaqswpmW6TkagbwMg",
  },
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "InvoiceGen",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Free online invoice maker and AI invoice generator with 10 templates, 160+ ISO 4217 currencies, automatic tax and discount calculations, and PDF downloads.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <LandingPage />
      <Footer />
    </div>
  );
}
