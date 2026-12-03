import React, { Suspense } from "react";
import CreateInvoice from "@/components/CreateInvoice";

export default function CreateInvoicePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading editor...</div>}>
      <CreateInvoice />
    </Suspense>
  );
}
