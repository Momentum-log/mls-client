"use client";

import React, { Suspense } from "react";
import { ReceiptText } from "lucide-react";
import { InvoicesSidebar } from "@/components/invoice";

/**
 * Invoices List Page matching Invoices.dc.html:
 * Two-pane layout on desktop; automatically selects the first invoice on entry.
 */
export default function InvoicesPage() {
  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="font-sans text-2xl md:text-[30px] font-bold leading-9 tracking-tight text-gray-900">
          Invoices
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(360px,430px)_1fr] gap-5 items-start">
        <Suspense fallback={<div className="h-96 bg-gray-200/70 rounded-3xl animate-pulse" />}>
          <InvoicesSidebar autoSelectFirst />
        </Suspense>

        <div className="hidden lg:flex lg:sticky lg:top-6 bg-white border border-dashed border-gray-300 rounded-3xl p-12 flex-col items-center justify-center text-center gap-3 min-h-[360px]">
          <span className="w-12 h-12 rounded-[14px] bg-brand-blue-tint text-brand-blue inline-flex items-center justify-center">
            <ReceiptText className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <h2 className="font-sans text-lg font-bold text-gray-900">
            Select an invoice
          </h2>
          <p className="text-sm text-gray-600 max-w-xs">
            Choose an invoice from the list to view its receipt, pay a pending
            balance, or download the PDF.
          </p>
        </div>
      </div>
    </div>
  );
}
