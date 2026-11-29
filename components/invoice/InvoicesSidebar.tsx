"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CircleAlert,
  CircleCheck,
  Clock,
  List,
  ReceiptText,
  Search,
} from "lucide-react";
import { useGetInvoices } from "@/hooks/invoices/use-invoices-api";
import { usePagination } from "@/hooks/use-pagination";
import { formatInvoiceDate } from "@/utils/invoice-helpers";
import { Invoice, InvoiceStatus } from "@/types/invoice";
import { StatusBadge } from "@/components/ui/status-badge";
import { Pagination } from "@/components/ui/pagination";
import { fieldClasses } from "@/components/ui/input";
import { formatMoney } from "@/components/dashboard/dashboard-utils";
import { cn } from "@/utils/cn";

type FilterStatus = InvoiceStatus | "ALL";

const VALID_STATUSES: readonly FilterStatus[] = [
  "ALL",
  InvoiceStatus.PAID,
  InvoiceStatus.PENDING,
  InvoiceStatus.EXPIRED,
];

/**
 * Props for the Momentum InvoicesSidebar list pane.
 */
export interface InvoicesSidebarProps {
  /** Currently selected invoice ID for highlighting. */
  selectedInvoiceId?: string;
  /** Optional callback when an invoice is selected (defaults to navigating to `/app/invoices/[id]`). */
  onInvoiceSelect?: (invoiceId: string) => void;
  /** When true and no invoice is selected yet, automatically opens the first invoice on desktop. */
  autoSelectFirst?: boolean;
}

const STATUS_TABS = [
  { label: "All", value: "ALL", icon: List },
  { label: "Paid", value: InvoiceStatus.PAID, icon: CircleCheck },
  { label: "Pending", value: InvoiceStatus.PENDING, icon: Clock },
  { label: "Expired", value: InvoiceStatus.EXPIRED, icon: CircleAlert },
] as const;

/**
 * Left-hand invoice list pane matching Invoices.dc.html:
 * double-border search, 4 icon tabs (All / Paid / Pending / Expired) synced to `?status=`,
 * automatic first-item selection on entry and tab switch, and compact pagination (10/25/50).
 */
export const InvoicesSidebar: React.FC<InvoicesSidebarProps> = ({
  selectedInvoiceId,
  onInvoiceSelect,
  autoSelectFirst = false,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawStatus = searchParams.get("status") as FilterStatus | null;
  const initialStatus: FilterStatus =
    rawStatus && VALID_STATUSES.includes(rawStatus) ? rawStatus : "ALL";

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>(initialStatus);

  const { page, pageSize, setPage, setPageSize, paginate } = usePagination({
    listName: "invoices",
    defaultPageSize: 10,
    allowedSizes: [10, 25, 50],
  });

  const { data: invoicesResponse, isLoading } = useGetInvoices({
    limit: 100,
    offset: 0,
  });

  const filterList = useCallback(
    (status: FilterStatus, query: string): Invoice[] => {
      const invoices = invoicesResponse?.invoices || [];
      const needle = query.trim().toLowerCase();
      return invoices.filter((invoice: Invoice) => {
        if (status !== "ALL" && invoice.status !== status) {
          return false;
        }
        if (!needle) return true;
        return (
          invoice.invoiceId?.toLowerCase().includes(needle) ||
          invoice.invoiceNumber?.toLowerCase().includes(needle)
        );
      });
    },
    [invoicesResponse],
  );

  const filteredInvoices = useMemo(
    () => filterList(filterStatus, searchQuery),
    [filterList, filterStatus, searchQuery],
  );

  const { items: pageInvoices } = paginate(filteredInvoices);

  const buildInvoiceUrl = useCallback(
    (invoiceId: string, status: FilterStatus) =>
      status === "ALL"
        ? `/app/invoices/${invoiceId}`
        : `/app/invoices/${invoiceId}?status=${status}`,
    [],
  );

  const navigateToInvoice = useCallback(
    (invoiceId: string, status: FilterStatus, replace = false) => {
      if (onInvoiceSelect) {
        onInvoiceSelect(invoiceId);
      } else {
        const url = buildInvoiceUrl(invoiceId, status);
        if (replace) router.replace(url);
        else router.push(url);
      }
    },
    [onInvoiceSelect, buildInvoiceUrl, router],
  );

  // Auto-select the first invoice on desktop when landing on `/app/invoices`
  useEffect(() => {
    if (!autoSelectFirst || selectedInvoiceId || isLoading) return;
    if (filteredInvoices.length === 0) return;
    if (typeof window !== "undefined" && !window.matchMedia("(min-width: 1024px)").matches) {
      return;
    }
    const firstId = filteredInvoices[0]?.invoiceId;
    if (firstId) {
      navigateToInvoice(firstId, filterStatus, true);
    }
  }, [
    autoSelectFirst,
    selectedInvoiceId,
    isLoading,
    filteredInvoices,
    filterStatus,
    navigateToInvoice,
  ]);

  const handleFilterChange = (nextStatus: FilterStatus) => {
    setFilterStatus(nextStatus);
    setPage(1);
    const nextList = filterList(nextStatus, searchQuery);
    const firstId = nextList[0]?.invoiceId;
    if (firstId) {
      navigateToInvoice(firstId, nextStatus);
    }
  };

  return (
    <section
      aria-label="Invoice list"
      className="bg-white border border-gray-200 rounded-3xl overflow-hidden flex flex-col"
    >
      {/* Search & Status Tabs */}
      <div className="p-4 flex flex-col gap-3 border-b border-gray-100">
        <div className={cn(fieldClasses, "h-11 px-3 py-0 items-center gap-2")}>
          <Search
            className="w-4 h-4 text-gray-500 shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <label htmlFor="invoices-search" className="sr-only">
            Search invoices
          </label>
          <input
            id="invoices-search"
            type="search"
            placeholder="Search invoices…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm font-medium text-foreground placeholder:text-gray-400"
          />
        </div>

        <div
          role="tablist"
          aria-label="Invoice status"
          className="grid grid-cols-4 gap-0.5 p-1 bg-gray-100 rounded-xl"
        >
          {STATUS_TABS.map(({ label, value, icon: Icon }) => {
            const active = filterStatus === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(value)}
                className={cn(
                  "inline-flex items-center justify-center gap-1 h-9 px-1 rounded-[9px] text-xs font-bold transition-colors cursor-pointer",
                  active
                    ? "bg-white text-brand-blue shadow-xs"
                    : "text-gray-700 hover:text-gray-900",
                )}
              >
                <Icon
                  className="w-3.5 h-3.5 shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="p-3 space-y-2 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[76px] bg-gray-100 rounded-2xl" />
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && pageInvoices.length === 0 && (
        <div className="py-10 px-6 text-center flex flex-col items-center gap-2">
          <ReceiptText
            className="w-10 h-10 text-gray-300"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-gray-600">
            {searchQuery || filterStatus !== "ALL"
              ? "No invoices match your search."
              : "No invoices yet."}
          </p>
        </div>
      )}

      {/* Invoice rows */}
      {!isLoading && pageInvoices.length > 0 && (
        <ul className="p-2 flex flex-col gap-1">
          {pageInvoices.map((invoice: Invoice) => {
            const isSelected = selectedInvoiceId === invoice.invoiceId;
            return (
              <li key={invoice.invoiceId}>
                <button
                  type="button"
                  aria-current={isSelected ? "true" : undefined}
                  onClick={() =>
                    navigateToInvoice(invoice.invoiceId || "", filterStatus)
                  }
                  className={cn(
                    "w-full flex items-center justify-between gap-3 p-3 rounded-[14px] text-left transition-colors cursor-pointer border-2",
                    isSelected
                      ? "border-brand-blue bg-brand-blue-tint"
                      : "border-transparent hover:bg-gray-50",
                  )}
                >
                  <span className="flex flex-col gap-0.5 min-w-0">
                    <strong className="text-base font-extrabold leading-5 text-gray-900 tabular-nums">
                      {formatMoney(
                        invoice.totalGrossAmount || 0,
                        invoice.currency || "PLN",
                      )}
                    </strong>
                    <span className="font-mono text-xs font-medium text-gray-600 truncate">
                      {invoice.invoiceNumber ||
                        invoice.invoiceId?.substring(0, 10)}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatInvoiceDate(invoice.createdAt, false)}
                    </span>
                  </span>
                  <StatusBadge
                    kind="invoice"
                    status={invoice.status || InvoiceStatus.PENDING}
                    small
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Pagination */}
      {!isLoading && filteredInvoices.length > 0 && (
        <div className="px-4 pb-4">
          <Pagination
            page={page}
            pageSize={pageSize}
            totalItems={filteredInvoices.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[10, 25, 50]}
            compact
          />
        </div>
      )}
    </section>
  );
};

export default InvoicesSidebar;
