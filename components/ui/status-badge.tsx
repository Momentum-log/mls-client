"use client";

import React from "react";
import {
  AlertCircle,
  Ban,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  FileText,
  Inbox,
  Info,
  MapPin,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { cn } from "@/utils/cn";
import {
  getStatusLabel,
  getStatusTone,
  type ShipmentStatus,
  type StatusTone,
} from "@/utils/shipment-status";
import { getInvoiceStatusLabel } from "@/utils/invoice-helpers";

export type StatusBadgeTone =
  | StatusTone
  | "pending"
  | "expired"
  | "paid";

/**
 * Props for the Momentum StatusBadge component.
 */
export interface StatusBadgeProps {
  /** Raw server status (shipment status or invoice PENDING | EXPIRED | PAID). */
  status?: ShipmentStatus | "PENDING" | "EXPIRED" | "PAID" | string;
  /** Selects shipment or invoice status mapping. Defaults to "shipment". */
  kind?: "shipment" | "invoice";
  /** Overrides the derived human-readable label. */
  label?: string;
  /** Overrides the derived colour tone. */
  tone?: StatusBadgeTone;
  /** Overrides the derived leading icon. */
  icon?: React.ReactNode;
  /** Renders compact 12px badge sizing for tables and dense rows. */
  small?: boolean;
  className?: string;
}

type IconComponent = React.ComponentType<{
  className?: string;
  strokeWidth?: number;
}>;

const SHIPMENT_STATUS_ICONS: Partial<Record<string, IconComponent>> = {
  CREATED: CreditCard,
  PAID: FileText,
  LABEL_PENDING: FileText,
  AWAITING_FULFILLMENT: Package,
  PICKUP_SCHEDULED: CalendarDays,
  AWAITING_DROPOFF: MapPin,
  AWAITING_HUB_CONFIRMATION: Truck,
  LEG2_PENDING: Truck,
  LEG2_CREATED: Truck,
  AWAITING_MLS_COLLECTION: Inbox,
  AT_HUB: Truck,
  CANCELLED: Ban,
  IN_TRANSIT: Truck,
  DELIVERED: CheckCircle2,
  COMPLETED: CheckCircle2,
  FAILED: XCircle,
  PAYMENT_FAILED: CreditCard,
  CREATION_FAILED: AlertCircle,
};

const TONE_ICONS: Record<StatusBadgeTone, IconComponent> = {
  info: Info,
  success: CheckCircle2,
  warning: Clock,
  danger: AlertCircle,
  neutral: Circle,
  pending: Clock,
  expired: AlertCircle,
  paid: CheckCircle2,
};

/**
 * Solid badge styles from DESIGN-HANDOFF §2.4 and design-system/tokens.json.
 * EXPIRED is explicitly danger red (#dc2626), never violet.
 */
const TONE_CLASSES: Record<StatusBadgeTone, string> = {
  info: "bg-[var(--color-info,#2563eb)] text-white",
  success: "bg-success-fg text-white",
  warning: "bg-brand-yellow text-foreground",
  pending: "bg-brand-yellow text-foreground",
  danger: "bg-[var(--color-danger,#dc2626)] text-white",
  expired: "bg-[var(--color-danger,#dc2626)] text-white",
  neutral: "bg-gray-600 text-white",
  paid: "bg-brand-blue text-white",
};

const INVOICE_TONES: Record<string, StatusBadgeTone> = {
  PENDING: "pending",
  EXPIRED: "expired",
  PAID: "paid",
};

/**
 * Solid high-contrast status badge with a leading icon for shipments and invoices.
 * Always derives label, colour, and icon from the raw server status.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status = "",
  kind = "shipment",
  label,
  tone,
  icon,
  small = false,
  className,
}) => {
  const normalized = String(status).toUpperCase();

  const resolvedLabel =
    label ??
    (kind === "invoice"
      ? getInvoiceStatusLabel(normalized)
      : getStatusLabel(normalized));

  const resolvedTone: StatusBadgeTone =
    tone ??
    (kind === "invoice"
      ? INVOICE_TONES[normalized] ?? "neutral"
      : getStatusTone(normalized));

  const IconComp =
    !tone && kind === "shipment" && SHIPMENT_STATUS_ICONS[normalized]
      ? SHIPMENT_STATUS_ICONS[normalized]!
      : TONE_ICONS[resolvedTone];

  return (
    <span
      role="status"
      aria-label={`${kind === "invoice" ? "Invoice" : "Shipment"} status: ${resolvedLabel}`}
      className={cn(
        "inline-flex items-center rounded-full font-semibold whitespace-nowrap",
        small
          ? "gap-1 py-1 pl-1.5 pr-2.5 text-xs leading-3"
          : "gap-1.5 py-1.5 pl-1.5 pr-3 text-[13px] leading-4",
        TONE_CLASSES[resolvedTone],
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center shrink-0",
          small ? "w-3 h-3" : "w-4 h-4",
        )}
        aria-hidden="true"
      >
        {icon ?? (
          <IconComp
            className={small ? "w-3 h-3" : "w-4 h-4"}
            strokeWidth={2.2}
          />
        )}
      </span>
      <span>{resolvedLabel}</span>
    </span>
  );
};

export default StatusBadge;
