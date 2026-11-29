import { formatCurrency } from "@/utils/currency-formatter";
import { getShipmentDisplayName } from "@/utils/shipment-helper";
import { getStatusLabel, isActive } from "@/utils/shipment-status";
import type { Shipment } from "@/types/shipping";
import type { Invoice } from "@/types/invoice";

/**
 * Formats an amount with its currency symbol (PLN / EUR or ISO code fallback).
 */
export function formatMoney(amount: number, currency = "PLN"): string {
  const code = currency.toUpperCase();
  if (code === "PLN" || code === "EUR") {
    return formatCurrency(amount, code);
  }
  return `${amount.toFixed(2)} ${code}`;
}

/**
 * Formats a per-currency spend map (e.g. `{ PLN: 842, EUR: 96 }`) into
 * a single non-converted string (`"842,00 zł + €96.00"`).
 */
export function formatMultiCurrencyTotals(
  totals: Record<string, number>,
  fallbackCurrency = "PLN",
): { primary: string; secondary: string | null } {
  const entries = Object.entries(totals).filter(([, value]) => value > 0);
  if (entries.length === 0) {
    return { primary: formatMoney(0, fallbackCurrency), secondary: null };
  }
  // Prefer PLN first, then EUR, then alphabetical
  entries.sort(([a], [b]) => {
    const rank = (c: string) => (c === "PLN" ? 0 : c === "EUR" ? 1 : 2);
    return rank(a) - rank(b) || a.localeCompare(b);
  });
  const [firstCurrency, firstAmount] = entries[0];
  const primary = formatMoney(firstAmount, firstCurrency);
  if (entries.length === 1) {
    return { primary, secondary: null };
  }
  const rest = entries
    .slice(1)
    .map(([c, val]) => formatMoney(val, c))
    .join(" + ");
  return { primary, secondary: `+ ${rest}` };
}

/**
 * Aggregates paid shipment spend by currency for the current month and lifetime.
 */
export function computeSpendByCurrency(shipments: Shipment[]) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const month: Record<string, number> = {};
  const lifetime: Record<string, number> = {};

  for (const shipment of shipments) {
    const pStatus = (shipment.paymentStatus || "").toLowerCase();
    if (pStatus !== "paid" && pStatus !== "succeeded") continue;

    const currency = (shipment.currency || "PLN").toUpperCase();
    const amount = Number(shipment.actualPrice || 0);
    if (!Number.isFinite(amount) || amount <= 0) continue;

    lifetime[currency] = (lifetime[currency] || 0) + amount;

    const d = new Date(shipment.createdAt);
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      month[currency] = (month[currency] || 0) + amount;
    }
  }

  return { month, lifetime };
}

/**
 * Counts active shipment sub-buckets for the Active Shipments stat sublabel.
 */
export function computeActiveBreakdown(shipments: Shipment[]): string {
  let inTransit = 0;
  let pickupBooked = 0;
  let toSend = 0;

  for (const s of shipments) {
    const status = String(s.shipmentStatus || "").toUpperCase();
    if (!isActive(status)) continue;
    if (status === "PICKUP_SCHEDULED") pickupBooked += 1;
    else if (
      status === "AWAITING_FULFILLMENT" ||
      status === "AWAITING_DROPOFF" ||
      status === "AWAITING_MLS_COLLECTION" ||
      status === "PAID" ||
      status === "LABEL_PENDING"
    ) {
      toSend += 1;
    } else {
      inTransit += 1;
    }
  }

  const parts: string[] = [];
  if (inTransit > 0) parts.push(`${inTransit} in transit`);
  if (pickupBooked > 0) parts.push(`${pickupBooked} pickup booked`);
  if (toSend > 0) parts.push(`${toSend} to send`);
  return parts.length > 0 ? parts.join(" · ") : "No active parcels right now";
}

/**
 * Builds a concise origin → destination route string for a shipment.
 */
export function formatShipmentRoute(shipment: Shipment): string {
  const from = shipment.pickupAddress?.city || shipment.pickupAddress?.countryCode;
  const toCity = shipment.dropoffAddress?.city;
  const toCountry = shipment.dropoffAddress?.countryCode;
  const to =
    toCity && toCountry ? `${toCity}, ${toCountry}` : toCity || toCountry;

  if (from && to) return `${from} → ${to}`;
  return getShipmentDisplayName(shipment);
}

/**
 * Builds a short human-readable event line for shipment lists.
 */
export function formatShipmentSummaryLine(shipment: Shipment): string {
  const status = String(shipment.shipmentStatus || "").toUpperCase();
  const dateStr = new Date(shipment.updatedAt || shipment.createdAt).toLocaleDateString(
    "en-GB",
    { day: "numeric", month: "short" },
  );

  switch (status) {
    case "CREATED":
      return `Awaiting payment · created ${dateStr}`;
    case "PAYMENT_FAILED":
      return `Payment didn’t go through · ${dateStr}`;
    case "AWAITING_FULFILLMENT":
      return "Paid · choose pickup or drop-off";
    case "PICKUP_SCHEDULED":
      return `Courier pickup booked · ${dateStr}`;
    case "AWAITING_DROPOFF":
      return "Label ready · bring to drop-off point";
    case "AWAITING_MLS_COLLECTION":
      return "Scheduled for Momentum collection";
    case "DELIVERED":
    case "COMPLETED":
      return `Delivered · ${dateStr}`;
    case "CANCELLED":
      return `Cancelled · ${dateStr}`;
    default:
      return `${getStatusLabel(status)} · updated ${dateStr}`;
  }
}

export type AttentionTone = "warning" | "info" | "success" | "danger";

export interface AttentionItem {
  id: string;
  title: string;
  ref: string;
  detail: string;
  cta: string;
  href: string;
  tone: AttentionTone;
  icon: "payment" | "pickup" | "label" | "alert";
  timerLabel?: string;
  expiresAtMs?: number;
  priority: number;
}

function formatRemainingTime(expiresAtMs: number): string | undefined {
  const diff = expiresAtMs - Date.now();
  if (diff <= 0) return undefined;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remH = hours % 24;
    return `Expires in ${days}d ${remH}h`;
  }
  if (hours > 0) return `Expires in ${hours} h ${mins} min`;
  return `Expires in ${Math.max(1, mins)} min`;
}

/**
 * Builds the dashboard "Needs your attention" list sorted by soonest expiry first.
 */
export function buildAttentionItems(
  shipments: Shipment[],
  invoices: Invoice[],
): AttentionItem[] {
  const items: AttentionItem[] = [];

  for (const inv of invoices) {
    if (String(inv.status || "").toUpperCase() !== "PENDING") continue;
    const activeLink = inv.paymentLinks?.find((l) => l.status === "active");
    const expiresAtMs = activeLink?.expiresAt
      ? new Date(activeLink.expiresAt).getTime()
      : undefined;
    const timerLabel = expiresAtMs ? formatRemainingTime(expiresAtMs) : undefined;
    items.push({
      id: `inv-${inv.invoiceId}`,
      title: "Pay to confirm your booking",
      ref: inv.invoiceNumber,
      detail: formatMoney(inv.totalGrossAmount, inv.currency || "PLN"),
      cta: "Pay now",
      href: `/app/invoices/${inv.invoiceId}`,
      tone: "warning",
      icon: "payment",
      timerLabel,
      expiresAtMs,
      priority: 1,
    });
  }

  for (const s of shipments) {
    const status = String(s.shipmentStatus || "").toUpperCase();
    const ref = s.customTrackingNumber || s.carrierTrackingNumber || s.id;
    const route = formatShipmentRoute(s);

    if (status === "PAYMENT_FAILED") {
      items.push({
        id: `ship-payfail-${s.id}`,
        title: "Your payment didn’t go through",
        ref,
        detail: `${route} · ${formatMoney(s.actualPrice || 0, s.currency || "PLN")}`,
        cta: "Pay again",
        href: `/app/shipments/${s.id}`,
        tone: "danger",
        icon: "payment",
        priority: 2,
      });
    } else if (status === "AWAITING_FULFILLMENT") {
      items.push({
        id: `ship-fulfill-${s.id}`,
        title: "Choose how your parcel leaves you",
        ref,
        detail: `${route} · book a courier pickup or find a drop-off point`,
        cta: "Book pickup",
        href: `/app/shipments/${s.id}`,
        tone: "info",
        icon: "pickup",
        priority: 3,
      });
    } else if (status === "AWAITING_DROPOFF") {
      items.push({
        id: `ship-dropoff-${s.id}`,
        title: "Your label is ready to print",
        ref,
        detail: `${route} · bring your parcel to a drop-off point`,
        cta: "View label",
        href: `/app/shipments/${s.id}`,
        tone: "success",
        icon: "label",
        priority: 4,
      });
    } else if (status === "AWAITING_MLS_COLLECTION") {
      items.push({
        id: `ship-collect-${s.id}`,
        title: "Momentum will collect your parcel",
        ref,
        detail: `${route} · check collection details and any fee due`,
        cta: "View details",
        href: `/app/shipments/${s.id}`,
        tone: "info",
        icon: "pickup",
        priority: 4,
      });
    } else if (status === "FAILED" || status === "CREATION_FAILED") {
      items.push({
        id: `ship-fail-${s.id}`,
        title: "Something went wrong with your shipment",
        ref,
        detail: `${route} · contact support with your reference`,
        cta: "Get help",
        href: `/app/shipments/${s.id}`,
        tone: "danger",
        icon: "alert",
        priority: 2,
      });
    }
  }

  return items.sort((a, b) => {
    const aExp = a.expiresAtMs ?? Number.MAX_SAFE_INTEGER;
    const bExp = b.expiresAtMs ?? Number.MAX_SAFE_INTEGER;
    if (aExp !== bExp) return aExp - bExp;
    return a.priority - b.priority;
  });
}
