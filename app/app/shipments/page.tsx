"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ban,
  CircleAlert,
  CircleCheck,
  Copy,
  Eye,
  Layers,
  List,
  Plus,
  Search,
  Truck,
} from "lucide-react";
import { useGetShipmentHistory } from "@/hooks/shipments/use-shipments";
import { useDuplicateShipment } from "@/hooks/shipments/use-duplicate-shipment";
import { usePagination } from "@/hooks/use-pagination";
import { useToast } from "@/hooks/use-toast";
import { StatusBadge } from "@/components/ui/status-badge";
import { Pagination } from "@/components/ui/pagination";
import { fieldClasses } from "@/components/ui/input";
import CopyButton from "@/components/ui/copy-button";
import ActionMenu from "@/components/ui/action-menu";
import {
  formatMoney,
  formatShipmentRoute,
  formatShipmentSummaryLine,
} from "@/components/dashboard/dashboard-utils";
import {
  isDelivered,
  isTerminalFailure,
} from "@/utils/shipment-status";
import { cn } from "@/utils/cn";
import type { Shipment } from "@/types/shipping";

type FilterBucket = "all" | "action" | "transit" | "done" | "cancelled";

const ACTION_STATUSES = new Set([
  "CREATED",
  "PAYMENT_FAILED",
  "AWAITING_FULFILLMENT",
  "AWAITING_DROPOFF",
  "AWAITING_MLS_COLLECTION",
  "FAILED",
  "CREATION_FAILED",
]);

function getFilterBucket(status: string): Exclude<FilterBucket, "all"> {
  const s = status.toUpperCase();
  if (ACTION_STATUSES.has(s)) return "action";
  if (isDelivered(s)) return "done";
  if (s === "CANCELLED") return "cancelled";
  return "transit";
}

function getNextStepHint(status: string): string {
  switch (status.toUpperCase()) {
    case "CREATED":
      return "Pay to confirm";
    case "PAYMENT_FAILED":
      return "Pay again";
    case "LABEL_PENDING":
      return "Label being prepared";
    case "AWAITING_FULFILLMENT":
      return "Book a pickup";
    case "AWAITING_DROPOFF":
      return "Print label";
    case "AWAITING_MLS_COLLECTION":
      return "Collection scheduled";
    case "DELIVERED":
      return "Delivered";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "—";
    default:
      return "Track progress";
  }
}

function formatPackageMeta(shipment: Shipment): string {
  const pkgCount = shipment.packages?.length || 1;
  const totalWeight = shipment.packages?.reduce((sum, p) => {
    const raw =
      typeof p.weight === "object" && p.weight !== null
        ? p.weight.value
        : p.weight;
    const val = Number(raw);
    return sum + (Number.isFinite(val) ? val : 0);
  }, 0);
  const pkgText = `${pkgCount} ${pkgCount === 1 ? "package" : "packages"}`;
  if (totalWeight && totalWeight > 0) {
    return `${pkgText} · ${Number(totalWeight.toFixed(1))} kg`;
  }
  return pkgText;
}

/**
 * Signed-in My Shipments list matching Shipments.dc.html (Proposal §9.3):
 * search, status filter chips with counts, desktop table, mobile cards, and pagination.
 */
export default function ShipmentHistoryPage() {
  const { data: shipments, isLoading, error } = useGetShipmentHistory();
  const { duplicateShipment } = useDuplicateShipment();
  const router = useRouter();
  const { addToast } = useToast();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterBucket>("all");

  const { page, pageSize, setPage, setPageSize, paginate } = usePagination({
    listName: "shipments",
    defaultPageSize: 10,
    allowedSizes: [10, 25, 50, 100],
  });

  const sortedShipments = useMemo(() => {
    if (!shipments) return [];
    return [...shipments].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [shipments]);

  const counts = useMemo(() => {
    const map: Record<FilterBucket, number> = {
      all: sortedShipments.length,
      action: 0,
      transit: 0,
      done: 0,
      cancelled: 0,
    };
    for (const s of sortedShipments) {
      map[getFilterBucket(s.shipmentStatus || "")] += 1;
    }
    return map;
  }, [sortedShipments]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sortedShipments.filter((s) => {
      if (filter !== "all" && getFilterBucket(s.shipmentStatus || "") !== filter) {
        return false;
      }
      if (!needle) return true;
      const haystack = [
        s.customTrackingNumber,
        s.carrierTrackingNumber,
        s.id,
        s.pickupAddress?.city,
        s.pickupAddress?.countryCode,
        s.dropoffAddress?.city,
        s.dropoffAddress?.countryCode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [sortedShipments, filter, query]);

  const { items: pageRows } = paginate(filtered);

  const handleCopyTracking = (trackingNumber: string) => {
    if (!trackingNumber) return;
    navigator.clipboard.writeText(trackingNumber);
    addToast({
      message: "Tracking number copied to clipboard",
      type: "success",
    });
  };

  const filterDefs: {
    id: FilterBucket;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: "all", label: "All", icon: List },
    { id: "action", label: "Needs action", icon: CircleAlert },
    { id: "transit", label: "On the way", icon: Truck },
    { id: "done", label: "Delivered", icon: CircleCheck },
    { id: "cancelled", label: "Cancelled", icon: Ban },
  ];

  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-10 w-52 bg-gray-200 rounded-xl" />
        <div className="h-12 bg-gray-200/70 rounded-xl" />
        <div className="h-96 bg-gray-200/70 rounded-3xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 rounded-3xl bg-danger-bg border border-danger-tint text-center text-danger-fg font-semibold">
        Error loading shipments. Please try again later.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-2xl md:text-[30px] font-bold leading-9 tracking-tight text-gray-900">
          My shipments
        </h1>
        <Link
          href="/app/shipments/new"
          className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-brand-blue text-white text-sm font-bold hover:bg-brand-yellow hover:text-foreground hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)] transition-all duration-200 shadow-brand"
        >
          <Plus className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
          <span>New Shipment</span>
        </Link>
      </header>

      {/* Search + status filter chips */}
      <div className="flex flex-wrap items-center gap-3">
        <div
          className={cn(
            fieldClasses,
            "flex-1 min-w-[260px] h-11 px-3.5 py-0 items-center gap-2",
          )}
        >
          <Search
            className="w-[18px] h-[18px] text-gray-500 shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <label htmlFor="shipments-search" className="sr-only">
            Search shipments
          </label>
          <input
            id="shipments-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search tracking number, city or country"
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm font-medium text-foreground placeholder:text-gray-400"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by status"
          className="flex flex-wrap gap-2"
        >
          {filterDefs.map((def) => {
            const active = filter === def.id;
            const Icon = def.icon;
            return (
              <button
                key={def.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(def.id);
                  setPage(1);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer",
                  active
                    ? "bg-foreground text-white"
                    : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50",
                )}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{def.label}</span>
                <span className="opacity-75 tabular-nums">{counts[def.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop table + Mobile cards */}
      <section
        aria-label="Shipments"
        className="bg-white border border-gray-200 rounded-3xl overflow-hidden"
      >
        {pageRows.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <p className="text-[15px] font-medium text-gray-600">
              {sortedShipments.length === 0
                ? "You haven’t booked any shipments yet."
                : "No shipments match this filter."}
            </p>
            {sortedShipments.length === 0 && (
              <Link
                href="/app/shipments/new"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-brand-blue text-white text-sm font-bold hover:bg-brand-yellow hover:text-foreground hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)] transition-all duration-200"
              >
                <Plus className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                <span>Book your first shipment</span>
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                    <th scope="col" className="py-3.5 pl-5 pr-3">
                      Tracking
                    </th>
                    <th scope="col" className="py-3.5 px-3">
                      Route
                    </th>
                    <th scope="col" className="py-3.5 px-3">
                      Status
                    </th>
                    <th scope="col" className="py-3.5 px-3">
                      Latest / ETA
                    </th>
                    <th scope="col" className="py-3.5 px-3 text-right">
                      Price
                    </th>
                    <th scope="col" className="py-3.5 pl-3 pr-5 text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pageRows.map((shipment) => {
                    const tracking = shipment.customTrackingNumber || "";
                    const detailHref = `/app/shipments/${tracking || shipment.id}`;
                    const bookedDate = new Date(
                      shipment.createdAt,
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    });

                    return (
                      <tr
                        key={shipment.id}
                        className="hover:bg-gray-50/70 transition-colors"
                      >
                        <td className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={detailHref}
                              className="font-mono text-[13px] font-semibold text-gray-900 hover:text-brand-blue"
                            >
                              {isTerminalFailure(shipment.shipmentStatus)
                                ? tracking || shipment.id.slice(0, 12)
                                : tracking || shipment.id.slice(0, 12)}
                            </Link>
                            {tracking && !isTerminalFailure(shipment.shipmentStatus) && (
                              <CopyButton
                                text={tracking}
                                tooltipText="Copy tracking number"
                              />
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            Booked {bookedDate}
                          </span>
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="font-semibold text-gray-900">
                            {formatShipmentRoute(shipment)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatPackageMeta(shipment)}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <StatusBadge status={shipment.shipmentStatus} small />
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="text-gray-700">
                            {formatShipmentSummaryLine(shipment)}
                          </div>
                          <div className="text-xs font-semibold text-brand-blue">
                            {getNextStepHint(shipment.shipmentStatus)}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-right font-bold text-gray-900 whitespace-nowrap tabular-nums">
                          {formatMoney(
                            shipment.actualPrice || 0,
                            shipment.currency || "PLN",
                          )}
                        </td>

                        <td className="py-3.5 pl-3 pr-5 text-right">
                          <ActionMenu
                            actions={[
                              {
                                label: "View shipment",
                                icon: Eye,
                                onClick: () => router.push(detailHref),
                              },
                              ...(tracking
                                ? [
                                    {
                                      label: "Copy tracking number",
                                      icon: Copy,
                                      onClick: () => handleCopyTracking(tracking),
                                    },
                                  ]
                                : []),
                              {
                                label: "Duplicate shipment",
                                icon: Layers,
                                onClick: () => duplicateShipment(shipment),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile card layout */}
            <ul className="md:hidden divide-y divide-gray-100">
              {pageRows.map((shipment) => {
                const tracking = shipment.customTrackingNumber || "";
                const detailHref = `/app/shipments/${tracking || shipment.id}`;
                return (
                  <li key={shipment.id} className="p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={detailHref}
                        className="font-mono text-[13px] font-semibold text-gray-900 hover:text-brand-blue truncate"
                      >
                        {tracking || shipment.id.slice(0, 12)}
                      </Link>
                      <StatusBadge status={shipment.shipmentStatus} small />
                    </div>
                    <Link
                      href={detailHref}
                      className="text-sm font-semibold text-gray-900"
                    >
                      {formatShipmentRoute(shipment)}
                    </Link>
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                      <span className="truncate">
                        {formatShipmentSummaryLine(shipment)}
                      </span>
                      <span className="font-bold text-sm text-gray-900 tabular-nums shrink-0">
                        {formatMoney(
                          shipment.actualPrice || 0,
                          shipment.currency || "PLN",
                        )}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="px-5 pb-4">
              <Pagination
                page={page}
                pageSize={pageSize}
                totalItems={filtered.length}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[10, 25, 50, 100]}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
