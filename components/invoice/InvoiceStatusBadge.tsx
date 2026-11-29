/**
 * Invoice Status Badge Component
 *
 * Thin wrapper around `StatusBadge` (`kind="invoice"`) so every invoice status
 * badge shares the Momentum solid-fill palette (with EXPIRED in danger red).
 *
 * @module components/invoice/InvoiceStatusBadge
 */

import React from "react";
import { InvoiceStatus } from "@/types/invoice";
import { StatusBadge } from "@/components/ui/status-badge";

/**
 * Props for InvoiceStatusBadge component
 */
export interface InvoiceStatusBadgeProps {
  /** Invoice status to display */
  status: InvoiceStatus | string;
  /** Optional additional CSS classes */
  className?: string;
  /** Optional custom label (overrides default label) */
  label?: string;
  /** Whether to show as small badge or normal (default: false) */
  small?: boolean;
}

/**
 * Displays an invoice status badge (PENDING yellow, EXPIRED danger red, PAID brand blue).
 */
export const InvoiceStatusBadge: React.FC<InvoiceStatusBadgeProps> = ({
  status,
  className,
  label,
  small = false,
}) => (
  <StatusBadge
    kind="invoice"
    status={status}
    label={label}
    small={small}
    className={className}
  />
);

InvoiceStatusBadge.displayName = "InvoiceStatusBadge";
