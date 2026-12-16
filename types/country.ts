/**
 * Country and Currency types for multi-currency support.
 * Based on PRD: prd-client-currency-display.md
 */

/** Supported currency codes */
/** NGN is offered only while the server reports Paystack available. */
export type SupportedCurrency = "PLN" | "EUR" | "NGN";

/** Country store state */
export interface CountryState {
  /** ISO 3166-1 alpha-2 country code (e.g., 'PL', 'DE') */
  countryCode: string;
  /** Display currency based on country */
  currency: SupportedCurrency;
  /** Whether country has been detected via Browser location */
  isDetected: boolean;
  /** Whether user manually overrode the detected country */
  isManualOverride: boolean;
  /** Loading state for detection */
  isLoading: boolean;
}

/** Country store actions */
export interface CountryActions {
  /** Set country manually (triggers manual override flag) */
  setCountry: (code: string) => void;
  /** Set currency manually */
  setCurrency: (currency: SupportedCurrency) => void;
  /**
   * Suggest a currency from what we know about the customer (billing country,
   * pickup country). Ignored once the customer has chosen one.
   */
  suggestCurrency: (currency: SupportedCurrency) => void;
  /** Detect country via Browser geolocation */
  detectCountry: () => Promise<void>;
  /** Reset to auto-detect mode */
  reset: () => void;
}

/** Combined store type */
export type CountryStore = CountryState & CountryActions;
