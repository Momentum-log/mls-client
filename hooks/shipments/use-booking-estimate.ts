"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGetShippingEstimate } from "@/hooks/shipments/use-shipments";
import { useToast } from "@/hooks/use-toast";
import { getEstimatePayload } from "@/app/(marketing)/shipping-estimate/utils";
import type { Address, Package } from "@/store/shipment-store";
import type { SupportedCurrency } from "@/types/country";
import type {
  CustomsData,
  ShippingEstimateResponse,
  ShippingTier,
} from "@/types/shipping";
import { getOrSetGuestId } from "@/utils/auth-helper";
import { deepTransformData } from "@/utils/data-transform";
import { extractApiError } from "@/utils/error-handler";
import { toFiniteNumber } from "@/utils/package-weight";
import { displayPrice } from "@/utils/price";

interface UseBookingEstimateArgs {
  sender: Address | null;
  recipient: Address | null;
  packages: Package[];
  customs: CustomsData | null;
  isInternational: boolean;
  countryCode: string | undefined;
  activeCurrency: SupportedCurrency;
  expandedSection: string | null;
  selectedTier: ShippingTier | null;
  setEstimateId: (id: string) => void;
  clearEstimate: () => void;
  markSectionIncomplete: (section: string) => void;
}

interface QuotedEstimate {
  signature: string;
  data: ShippingEstimateResponse;
}

/**
 * Manages the quote/rate calculation lifecycle for the new-shipment booking flow:
 * - tracks the shipment signature so stale quotes are invalidated automatically
 * - auto-fetches rates when the customer enters the "service" step
 * - derives branded display tiers/errors and currency metadata without mutating raw handles
 */
export function useBookingEstimate({
  sender,
  recipient,
  packages,
  customs,
  isInternational,
  countryCode,
  activeCurrency,
  expandedSection,
  selectedTier,
  setEstimateId,
  clearEstimate,
  markSectionIncomplete,
}: UseBookingEstimateArgs) {
  const { addToast } = useToast();
  const [quotedEstimate, setQuotedEstimate] = useState<QuotedEstimate | null>(
    null,
  );
  const lastFetchedEstimateSignatureRef = useRef<string | null>(null);

  /**
   * Everything that changes what is being shipped, or what it should cost.
   * Used both to skip redundant re-quotes and to detect a stale one. The
   * currency is deliberately not part of it: the quote holds every currency.
   */
  const shipmentSignature = useMemo(
    () =>
      JSON.stringify({
        sender,
        recipient,
        packages,
        countryCode: countryCode || null,
        customs: customs || null,
        isInternational,
      }),
    [sender, recipient, packages, countryCode, customs, isInternational],
  );

  // Only expose an estimate whose signature still matches the current form.
  const estimate =
    quotedEstimate && quotedEstimate.signature === shipmentSignature
      ? quotedEstimate.data
      : null;

  // Branding is a display concern only. `routingRef` and `estimateId` are on
  // the skip list, so the copy is rewritten while the handles stay intact.
  const displayTiers = useMemo(
    () => (estimate?.tiers ? deepTransformData(estimate.tiers) : undefined),
    [estimate],
  );

  // Carrier errors are customer-facing too, and carry the carrier's real name
  // in their text ("FedEx Rate Error: 400"). Brand them like everything else.
  const displayErrors = useMemo(
    () => (estimate?.errors ? deepTransformData(estimate.errors) : undefined),
    [estimate],
  );

  // A quote carries its price in every offered currency, so the switcher only
  // changes which total is shown. Some routes (Momentum's Nigeria <-> EU) are
  // charged in one currency set by staff, and an older server quotes in one
  // only: there the switcher would do nothing, so the currency is stated.
  const laneCurrency = useMemo(() => {
    const quoted = Object.values(estimate?.tiers ?? {})[0];
    if (!quoted) return null;
    if (quoted.price && Object.keys(quoted.price.totals).length > 1) return null;
    return quoted.price?.currency ?? quoted.currency;
  }, [estimate]);

  // What the customer is charged in: the currency shown for the chosen tier.
  const chargeCurrency = selectedTier
    ? displayPrice(selectedTier, activeCurrency).currency
    : activeCurrency;

  const displaySelectedTier = useMemo(
    () => (selectedTier ? deepTransformData(selectedTier) : null),
    [selectedTier],
  );

  const { mutate: getRates, isPending: isCalculatingRates } =
    useGetShippingEstimate({
      onSuccess: (data) => {
        const sig = lastFetchedEstimateSignatureRef.current;
        if (sig) {
          setQuotedEstimate({ signature: sig, data });
        }
        setEstimateId(data.estimateId);
      },
      onError: (error: unknown) => {
        // A 400 carries a reason meant for the customer, e.g. Nigeria <-> EU
        // prices being unavailable; anything else gets the generic message.
        const { statusCode, message } = extractApiError(error);
        addToast({
          title: "Calculation Failed",
          message:
            statusCode === 400 && message
              ? message
              : "Unable to calculate shipping rates. Please check address details.",
          type: "error",
        });
      },
    });

  const resetEstimateSignature = useCallback(() => {
    lastFetchedEstimateSignatureRef.current = null;
  }, []);

  const invalidateQuote = useCallback(() => {
    setQuotedEstimate(null);
    clearEstimate();
    lastFetchedEstimateSignatureRef.current = null;
    markSectionIncomplete("service");
  }, [clearEstimate, markSectionIncomplete]);

  /**
   * Discard a quote that no longer describes this shipment.
   *
   * The server still resolves a stale `estimateId`, so keeping one around
   * books the previous quote — a different parcel, at a price the customer
   * never saw — instead of failing. Deriving this from the signature rather
   * than from individual change handlers means a new form field cannot forget
   * to invalidate.
   */
  useEffect(() => {
    if (lastFetchedEstimateSignatureRef.current === null) return;
    if (lastFetchedEstimateSignatureRef.current === shipmentSignature) return;
    lastFetchedEstimateSignatureRef.current = null;
    clearEstimate();
    markSectionIncomplete("service");
  }, [shipmentSignature, clearEstimate, markSectionIncomplete]);

  // Auto-fetch rates if we land on Service Selection (e.g. from Duplicate functionality)
  useEffect(() => {
    if (
      expandedSection !== "service" ||
      isCalculatingRates ||
      !sender ||
      !recipient ||
      packages.length === 0
    ) {
      return;
    }

    const formattedPackages = packages.map((pkg) => ({
      weight: {
        value: parseFloat(toFiniteNumber(pkg.weight).toFixed(2)),
        units: "KG",
      },
      dimensions: {
        length: parseFloat(toFiniteNumber(pkg.length).toFixed(1)),
        width: parseFloat(toFiniteNumber(pkg.width).toFixed(1)),
        height: parseFloat(toFiniteNumber(pkg.height).toFixed(1)),
        units: "CM",
      },
    }));

    const payload = getEstimatePayload(
      {
        city: sender.city,
        countryCode: sender.country,
        stateOrProvinceCode: sender.stateOrProvinceCode || "",
        postalCode: sender.postalCode,
        streetLines: [sender.street],
        personName: sender.name,
        phoneNumber: sender.phone,
      },
      {
        city: recipient.city,
        countryCode: recipient.country,
        stateOrProvinceCode: recipient.stateOrProvinceCode || "",
        postalCode: recipient.postalCode,
        streetLines: [recipient.street],
        personName: recipient.name,
        phoneNumber: recipient.phone,
      },
      formattedPackages,
      getOrSetGuestId(),
      countryCode || undefined,
      customs || undefined,
      activeCurrency,
    );

    if (lastFetchedEstimateSignatureRef.current === shipmentSignature) {
      return;
    }

    lastFetchedEstimateSignatureRef.current = shipmentSignature;
    getRates(payload);
  }, [
    shipmentSignature,
    expandedSection,
    isCalculatingRates,
    sender,
    recipient,
    packages,
    getRates,
    countryCode,
    customs,
    addToast,
    isInternational,
    activeCurrency,
  ]);

  return {
    estimate,
    displayTiers,
    displayErrors,
    laneCurrency,
    chargeCurrency,
    displaySelectedTier,
    isFetchingRates: isCalculatingRates,
    invalidateQuote,
    resetEstimateSignature,
  };
}
