"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  Copy,
  MessageCircle,
  Plus,
  ReceiptText,
  Search,
} from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import {
  useGetShipmentHistory,
  useShipmentStats,
} from "@/hooks/shipments/use-shipments";
import { useGetInvoices } from "@/hooks/invoices/use-invoices-api";
import { useDuplicateShipment } from "@/hooks/shipments/use-duplicate-shipment";
import { StatusBadge } from "@/components/ui/status-badge";
import { fieldClasses } from "@/components/ui/input";
import { SUPPORT_WHATSAPP_DIGITS } from "@/components/ui/support-buttons";
import { AttentionQueue } from "@/components/dashboard/attention-queue";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { DashboardEmpty } from "@/components/dashboard/dashboard-empty";
import {
  buildAttentionItems,
  computeActiveBreakdown,
  computeSpendByCurrency,
  formatMultiCurrencyTotals,
  formatShipmentRoute,
  formatShipmentSummaryLine,
} from "@/components/dashboard/dashboard-utils";
import { cn } from "@/utils/cn";

/**
 * Signed-in customer Dashboard matching Main.dc.html, DashboardEmpty.dc.html,
 * and DashboardMobile.dc.html.
 */
export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [trackingQuery, setTrackingQuery] = useState("");

  const { activeCount, completedCount, recentShipments, currency, isLoading } =
    useShipmentStats();
  const { data: allShipments } = useGetShipmentHistory();
  const { data: invoicesData } = useGetInvoices({ limit: 50, offset: 0 });
  const { duplicateShipment } = useDuplicateShipment();

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    [],
  );

  const shipments = useMemo(() => allShipments ?? [], [allShipments]);
  const invoices = useMemo(() => invoicesData?.invoices ?? [], [invoicesData]);

  const attentionItems = useMemo(
    () => buildAttentionItems(shipments, invoices),
    [shipments, invoices],
  );

  const spend = useMemo(() => computeSpendByCurrency(shipments), [shipments]);
  const monthSpend = formatMultiCurrencyTotals(spend.month, currency);
  const lifetimeSpend = formatMultiCurrencyTotals(spend.lifetime, currency);
  const lifetimeLabel = lifetimeSpend.secondary
    ? `${lifetimeSpend.primary} ${lifetimeSpend.secondary}`
    : lifetimeSpend.primary;

  const activeSublabel = useMemo(
    () => computeActiveBreakdown(shipments),
    [shipments],
  );

  const recentItems = recentShipments.slice(0, 5);
  const latestShipment = recentShipments[0];

  const handleTrackingSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = trackingQuery.trim();
    if (!trimmed) return;
    router.push(`/app/track?code=${encodeURIComponent(trimmed)}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-gray-200 rounded-xl" />
        <div className="h-44 bg-gray-200/70 rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-gray-200/70 rounded-3xl" />
          ))}
        </div>
        <div className="h-64 bg-gray-200/70 rounded-3xl" />
      </div>
    );
  }

  // First-run dashboard for brand new accounts with zero shipments
  if (shipments.length === 0 && invoices.length === 0) {
    return <DashboardEmpty user={user} />;
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-500">{todayLabel}</span>
          <h1 className="font-sans text-2xl md:text-[30px] font-bold leading-9 tracking-tight text-gray-900">
            Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <form
            role="search"
            aria-label="Find a shipment"
            onSubmit={handleTrackingSearch}
            className={cn(
              fieldClasses,
              "h-11 px-3.5 py-0 items-center gap-2 min-w-[240px] sm:w-[280px] flex-1 sm:flex-none",
            )}
          >
            <Search
              className="w-[18px] h-[18px] text-gray-500 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <label htmlFor="dashboard-track-search" className="sr-only">
              Tracking number
            </label>
            <input
              id="dashboard-track-search"
              type="search"
              value={trackingQuery}
              onChange={(e) => setTrackingQuery(e.target.value)}
              placeholder="Find by tracking number"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm font-medium text-foreground placeholder:text-gray-400"
            />
          </form>

          <Link
            href="/app/shipments/new"
            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-brand-blue text-white text-sm font-bold hover:bg-brand-yellow hover:text-foreground hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)] transition-all duration-200 shadow-brand shrink-0"
          >
            <Plus className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
            <span>New Shipment</span>
          </Link>
        </div>
      </header>

      {/* Needs your attention */}
      <AttentionQueue items={attentionItems} />

      {/* Stats */}
      <DashboardStats
        activeCount={activeCount}
        activeSublabel={activeSublabel}
        completedCount={completedCount}
        monthPrimary={monthSpend.primary}
        monthSecondary={monthSpend.secondary}
        lifetimeLabel={lifetimeLabel}
      />

      {/* Recent shipments + Right rail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section
          aria-labelledby="recent-h"
          className="lg:col-span-2 bg-white border border-gray-200 rounded-3xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 md:px-6 py-5 border-b border-gray-100">
            <h2
              id="recent-h"
              className="font-sans text-lg md:text-xl font-bold leading-7 text-gray-900"
            >
              Recent shipments
            </h2>
            <Link
              href="/app/shipments"
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-blue hover:text-brand-blue-dark"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>

          <ul className="divide-y divide-gray-100">
            {recentItems.map((shipment) => {
              const ref =
                shipment.customTrackingNumber ||
                shipment.carrierTrackingNumber ||
                shipment.id;
              return (
                <li key={shipment.id}>
                  <Link
                    href={`/app/shipments/${shipment.id}`}
                    className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 md:px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-[180px] flex flex-col gap-0.5">
                      <span className="font-mono text-[13px] font-semibold text-gray-900">
                        {ref}
                      </span>
                      <span className="text-sm font-medium text-gray-600">
                        {formatShipmentRoute(shipment)}
                      </span>
                    </div>

                    <span className="flex-1 min-w-[160px] text-[13px] text-gray-500">
                      {formatShipmentSummaryLine(shipment)}
                    </span>

                    <StatusBadge status={shipment.shipmentStatus} small />

                    <ChevronRight
                      className="w-[18px] h-[18px] text-gray-400 shrink-0 hidden sm:block"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Right rail */}
        <aside className="flex flex-col gap-4">
          <section
            aria-labelledby="qa-h"
            className="bg-white border border-gray-200 rounded-3xl p-5 flex flex-col gap-2.5"
          >
            <h2
              id="qa-h"
              className="font-sans text-[17px] font-bold leading-6 text-gray-900 mb-1"
            >
              Quick actions
            </h2>

            <Link
              href="/app/shipments/new"
              className="flex items-center gap-3 min-h-[48px] px-3 py-2 rounded-xl bg-gray-50 hover:bg-brand-blue-tint text-sm font-semibold text-gray-900 transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-info-bg text-info-fg inline-flex items-center justify-center shrink-0">
                <Plus className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <span>Book a new shipment</span>
            </Link>

            {latestShipment && (
              <button
                type="button"
                onClick={() => duplicateShipment(latestShipment)}
                className="flex items-center gap-3 min-h-[48px] px-3 py-2 rounded-xl bg-gray-50 hover:bg-brand-blue-tint text-sm font-semibold text-gray-900 transition-colors text-left cursor-pointer"
              >
                <span className="w-8 h-8 rounded-lg bg-info-bg text-info-fg inline-flex items-center justify-center shrink-0">
                  <Copy className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="flex-1 truncate">Repeat last shipment</span>
                {latestShipment.dropoffAddress?.city && (
                  <span className="font-mono text-xs font-medium text-gray-500 shrink-0">
                    → {latestShipment.dropoffAddress.city}
                  </span>
                )}
              </button>
            )}

            <Link
              href="/app/invoices"
              className="flex items-center gap-3 min-h-[48px] px-3 py-2 rounded-xl bg-gray-50 hover:bg-brand-blue-tint text-sm font-semibold text-gray-900 transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-info-bg text-info-fg inline-flex items-center justify-center shrink-0">
                <ReceiptText
                  className="w-[18px] h-[18px]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>
              <span>Download invoices</span>
            </Link>
          </section>

          <section
            aria-labelledby="heavy-h"
            className="rounded-3xl p-5 bg-brand-navy text-white flex flex-col gap-2"
          >
            <h2 id="heavy-h" className="font-sans text-[17px] font-bold leading-6">
              Sending 70 kg or more?
            </h2>
            <p className="text-sm leading-5 text-navy-fg">
              Heavy parcels and pallets go to our freight team for a personal
              quote.
            </p>
            <a
              href={`https://wa.me/${SUPPORT_WHATSAPP_DIGITS}?text=${encodeURIComponent("Hello Momentum, I need a freight quote for a heavy shipment (70 kg+).")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start mt-1.5 inline-flex items-center gap-2 h-10 px-4 rounded-[10px] bg-brand-yellow text-foreground text-[13px] font-bold hover:opacity-95 transition-opacity"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>WhatsApp the freight team</span>
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
