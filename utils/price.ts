import type { SupportedCurrency } from "@/types/country";
import type { LegacyPriceBreakdown, PublicPrice } from "@/types/shipping";

/** What a rate or tier shows: one total, and the VAT inside it. */
export interface DisplayPrice {
  total: number;
  /** VAT contained in `total`; null when the server did not say. */
  vat: number | null;
  ratePercent: number;
  /** `23` Polish VAT, `OSS` departure-country EU VAT; other codes mean 0 VAT. */
  vatCode: PublicPrice["vat"]["code"] | null;
  departureCountry?: string | null;
  displayLabel?: string;
  currency: SupportedCurrency;
}

/** Human-readable VAT line label for quote/checkout summaries. */
export const formatDisplayVatLabel = (price: DisplayPrice): string => {
  if (price.vatCode === "OSS") {
    return price.displayLabel
      ? `incl. ${price.displayLabel}`
      : price.departureCountry
        ? `incl. VAT ${price.departureCountry} ${price.ratePercent}% (OSS)`
        : `incl. ${price.ratePercent}% VAT (OSS)`;
  }
  if (price.vatCode === "23" || (price.ratePercent > 0 && price.vatCode !== "RC")) {
    return `incl. ${price.ratePercent}% VAT`;
  }
  return "VAT";
};

interface Priced {
  price?: PublicPrice;
  breakdown?: LegacyPriceBreakdown;
  actualPrice?: number;
  currency: string;
}

const asCurrency = (value: string): SupportedCurrency =>
  value === "PLN" || value === "NGN" ? value : "EUR";

/**
 * The price a customer pays, in `preferred` currency when the quote carries
 * it. Switching currency only changes which returned total is read: nothing is
 * requested again. A route charged in one currency (Momentum) ignores the
 * preference and shows its own.
 *
 * An older server sends `breakdown` instead of `price`; its total and VAT are
 * read the same way, in the currency it was quoted in.
 */
export const displayPrice = (
  option: Priced,
  preferred?: string,
): DisplayPrice => {
  const { price } = option;
  if (price) {
    const wanted = preferred ? price.totals[preferred] : undefined;
    if (wanted && preferred) {
      return {
        total: wanted.total,
        vat: wanted.vat,
        ratePercent: price.vat.ratePercent,
        vatCode: price.vat.code,
        departureCountry: price.vat.departureCountry ?? null,
        displayLabel: price.vat.displayLabel,
        currency: asCurrency(preferred),
      };
    }
    return {
      total: price.total,
      vat: price.vat.amount,
      ratePercent: price.vat.ratePercent,
      vatCode: price.vat.code,
      departureCountry: price.vat.departureCountry ?? null,
      displayLabel: price.vat.displayLabel,
      currency: asCurrency(price.currency),
    };
  }

  const { breakdown } = option;
  if (breakdown) {
    return {
      total: breakdown.total,
      vat: breakdown.vat,
      ratePercent: breakdown.vatRate,
      vatCode: breakdown.vat > 0 ? "23" : "0",
      currency: asCurrency(breakdown.currency),
    };
  }

  return {
    total: option.actualPrice ?? 0,
    vat: null,
    ratePercent: 0,
    vatCode: null,
    currency: asCurrency(option.currency),
  };
};

/** True when the quote can be shown in more than one currency. */
export const offersCurrencySwitch = (option: Priced | undefined): boolean =>
  !!option?.price && Object.keys(option.price.totals).length > 1;
