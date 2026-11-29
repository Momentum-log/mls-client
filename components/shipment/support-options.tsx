"use client";

import React from "react";
import { SupportButtons } from "@/components/ui/support-buttons";

interface SupportOptionsProps {
  /** Null until the shipment has been paid for and numbered. */
  trackingNumber: string | null;
}

/**
 * The ways to reach MLS about one shipment. Delegates to the shared
 * `SupportButtons` primitive with the tracking number pre-filled.
 */
export default function SupportOptions({ trackingNumber }: SupportOptionsProps) {
  return (
    <SupportButtons
      trackingNumber={trackingNumber}
      channels={["whatsapp", "email", "call"]}
      variant="stacked"
    />
  );
}
