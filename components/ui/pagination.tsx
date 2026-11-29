"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  formatPaginationRange,
  getPaginationRange,
} from "@/utils/pagination";

/**
 * Props for the Momentum Pagination footer component.
 */
export interface PaginationProps {
  /** Current 1-based page number. */
  page: number;
  /** Active rows per page. */
  pageSize: number;
  /** Total item count across all pages. */
  totalItems: number;
  /** Called when the user selects another page. */
  onPageChange: (page: number) => void;
  /** Called when the user changes rows per page (caller should reset to page 1). */
  onPageSizeChange: (pageSize: number) => void;
  /** Selectable rows-per-page options. Defaults to `[10, 25, 50, 100]`. */
  pageSizeOptions?: number[];
  /** Compact layout for narrow sidebar panes (e.g. InvoicesSidebar). */
  compact?: boolean;
  className?: string;
}

/**
 * Standard list pagination footer matching DESIGN-HANDOFF §2.5:
 * rows-per-page selector, range label ("1–10 of 33"), and Previous / page numbers / Next.
 * Supports a `compact` mode for narrow master-detail panes so controls never overflow.
 */
export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  compact = false,
  className,
}) => {
  const { totalPages, safePage, startItem, endItem, visiblePages } =
    getPaginationRange(page, pageSize, totalItems);
  const selectId = React.useId();

  if (compact) {
    return (
      <nav
        aria-label="Pagination"
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-200 text-xs text-gray-600",
          className,
        )}
      >
        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor={selectId}
            className="font-semibold text-gray-600 whitespace-nowrap"
          >
            Per page
          </label>
          <select
            id={selectId}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-9 rounded-lg border-2 border-[var(--color-field-ring,#a9cbec)] bg-white px-2 text-xs font-bold text-gray-900 shadow-[0_0_0_2px_var(--color-white,#ffffff),0_0_0_4px_var(--color-field-ring,#a9cbec)] focus-visible:outline-none focus-visible:border-brand-blue focus-visible:shadow-[0_0_0_2px_var(--color-white,#ffffff),0_0_0_5px_var(--color-field-ring-focus,#3b82d6)] transition-[border-color,box-shadow] duration-200 cursor-pointer"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <span className="font-medium text-gray-500 tabular-nums whitespace-nowrap">
            {formatPaginationRange(startItem, endItem, totalItems)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-brand-blue hover:bg-brand-blue-tint disabled:opacity-40 disabled:text-gray-400 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </button>

          <span className="px-1.5 font-semibold text-gray-700 tabular-nums whitespace-nowrap">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            aria-label="Next page"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-brand-blue hover:bg-brand-blue-tint disabled:opacity-40 disabled:text-gray-400 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-200 text-sm text-gray-600",
        className,
      )}
    >
      <div className="flex items-center gap-3 shrink-0">
        <label
          htmlFor={selectId}
          className="text-xs font-semibold text-gray-600 whitespace-nowrap"
        >
          Rows per page
        </label>
        <select
          id={selectId}
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="h-9 rounded-lg border-2 border-[var(--color-field-ring,#a9cbec)] bg-white px-2.5 text-sm font-semibold text-gray-900 shadow-[0_0_0_2px_var(--color-white,#ffffff),0_0_0_4px_var(--color-field-ring,#a9cbec)] focus-visible:outline-none focus-visible:border-brand-blue focus-visible:shadow-[0_0_0_2px_var(--color-white,#ffffff),0_0_0_5px_var(--color-field-ring-focus,#3b82d6)] transition-[border-color,box-shadow] duration-200 cursor-pointer"
        >
          {pageSizeOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <span className="text-xs font-medium text-gray-500 tabular-nums whitespace-nowrap">
          {formatPaginationRange(startItem, endItem, totalItems)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          <span>Previous</span>
        </button>

        <div className="hidden sm:flex items-center gap-1">
          {visiblePages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-gray-400 select-none"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                aria-current={entry === safePage ? "page" : undefined}
                className={cn(
                  "min-w-[36px] min-h-[36px] px-2 rounded-lg text-xs font-bold tabular-nums cursor-pointer transition-colors",
                  entry === safePage
                    ? "bg-brand-blue text-white"
                    : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50",
                )}
              >
                {entry}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <span>Next</span>
          <ChevronRight
            className="w-4 h-4"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
