"use client";

import { useState, useCallback, useEffect } from "react";
import { getPaginationRange } from "@/utils/pagination";

/**
 * Options for the `usePagination` hook.
 */
export interface UsePaginationOptions {
  /** Unique list name used for localStorage persistence (`mls.pageSize.<listName>`). */
  listName: string;
  /** Default rows per page when no preference is stored. Defaults to 10. */
  defaultPageSize?: number;
  /** Allowed rows-per-page values. Defaults to `[10, 25, 50, 100]`. */
  allowedSizes?: number[];
}

/**
 * Manages page number and persisted rows-per-page state for a list.
 * Changing page size always resets to page 1 (DESIGN-HANDOFF §2.5).
 */
export function usePagination({
  listName,
  defaultPageSize = 10,
  allowedSizes = [10, 25, 50, 100],
}: UsePaginationOptions) {
  const storageKey = `mls.pageSize.${listName}`;
  const [page, setPageState] = useState(1);
  const [pageSize, setPageSizeState] = useState(defaultPageSize);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;
      const parsed = Number.parseInt(saved, 10);
      if (Number.isFinite(parsed) && allowedSizes.includes(parsed)) {
        setPageSizeState(parsed);
      }
    } catch {
      // Ignore storage errors (private browsing / SSR).
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const setPage = useCallback((nextPage: number) => {
    setPageState(Math.max(1, Math.floor(nextPage)));
  }, []);

  const setPageSize = useCallback(
    (nextSize: number) => {
      setPageSizeState(nextSize);
      setPageState(1);
      try {
        window.localStorage.setItem(storageKey, String(nextSize));
      } catch {
        // Ignore storage errors.
      }
    },
    [storageKey],
  );

  const paginate = useCallback(
    <T,>(items: T[]) => {
      const range = getPaginationRange(page, pageSize, items.length);
      return {
        items: items.slice(range.startIndex, range.endIndex),
        range,
      };
    },
    [page, pageSize],
  );

  return {
    page,
    pageSize,
    setPage,
    setPageSize,
    paginate,
  };
}
