import React from "react";

export default function InvoiceGenLogo({ className = "", imgClassName = "h-11 sm:h-12" }) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="InvoiceGen"
        className={`${imgClassName} w-auto object-contain dark:rounded-lg dark:bg-white/95 dark:px-2.5 dark:py-1`}
      />
    </span>
  );
}
