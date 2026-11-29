/**
 * Pure pagination math helpers used by `usePagination` and `Pagination`.
 */

export interface PaginationRange {
  totalPages: number;
  safePage: number;
  startIndex: number;
  endIndex: number;
  startItem: number;
  endItem: number;
  visiblePages: (number | "ellipsis")[];
}

/**
 * Computes clamped page bounds, item range (1-indexed), and visible page numbers.
 *
 * @param page - Requested 1-based page number
 * @param pageSize - Number of rows per page (>= 1)
 * @param totalItems - Total number of items across all pages (>= 0)
 * @returns Normalized pagination bounds and visible page list
 */
export function getPaginationRange(
  page: number,
  pageSize: number,
  totalItems: number,
): PaginationRange {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const safeTotal = Math.max(0, Math.floor(totalItems));
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);

  const startIndex = (safePage - 1) * safeSize;
  const endIndex = Math.min(startIndex + safeSize, safeTotal);
  const startItem = safeTotal === 0 ? 0 : startIndex + 1;
  const endItem = endIndex;

  const visiblePages: (number | "ellipsis")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) visiblePages.push(i);
  } else {
    visiblePages.push(1);
    if (safePage > 3) visiblePages.push("ellipsis");
    const windowStart = Math.max(2, safePage - 1);
    const windowEnd = Math.min(totalPages - 1, safePage + 1);
    for (let i = windowStart; i <= windowEnd; i += 1) visiblePages.push(i);
    if (safePage < totalPages - 2) visiblePages.push("ellipsis");
    visiblePages.push(totalPages);
  }

  return {
    totalPages,
    safePage,
    startIndex,
    endIndex,
    startItem,
    endItem,
    visiblePages,
  };
}

/**
 * Formats the human-readable range label (e.g. "1–10 of 33" or "0 of 0").
 *
 * @param startItem - 1-based first item index (0 when empty)
 * @param endItem - 1-based last item index (0 when empty)
 * @param totalItems - Total item count
 * @returns Formatted range string
 */
export function formatPaginationRange(
  startItem: number,
  endItem: number,
  totalItems: number,
): string {
  if (totalItems <= 0) return "0 of 0";
  return `${startItem}–${endItem} of ${totalItems}`;
}
