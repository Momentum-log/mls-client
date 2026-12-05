import type { Address, Package } from "@/store/shipment-store";

const STORAGE_KEY = "mls.pendingQuote";
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface PendingQuoteDraft {
  pickup: Partial<Address>;
  dropoff: Partial<Address>;
  packages: Package[];
  currency?: string;
  selectedServiceType?: string;
  selectedServiceName?: string;
  estimateId?: string;
  createdAt: number;
}

/**
 * Persists a marketing/quick quote draft in localStorage so it survives
 * registration, login, email verification, and address onboarding.
 */
export function savePendingQuote(
  draft: Omit<PendingQuoteDraft, "createdAt">,
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PendingQuoteDraft = {
      ...draft,
      createdAt: Date.now(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

/**
 * Loads the saved pending quote draft if present and within its 24h TTL.
 */
export function loadPendingQuote(): PendingQuoteDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingQuoteDraft;
    if (!parsed || typeof parsed.createdAt !== "number") {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (Date.now() - parsed.createdAt > TTL_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Clears any saved pending quote draft once consumed or booked.
 */
export function clearPendingQuote(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
