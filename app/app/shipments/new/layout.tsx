"use client";

import React from "react";

/**
 * New Shipment Layout
 * Inherits the full-width app shell canvas so the booking flow spans edge to edge.
 */
export default function NewShipmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="w-full">{children}</div>;
}
