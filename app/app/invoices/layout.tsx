import React from "react";

/**
 * Invoices Layout
 * Inherits the app shell's gray-50 canvas without overriding it.
 */
export default function InvoicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="w-full">{children}</div>;
}
