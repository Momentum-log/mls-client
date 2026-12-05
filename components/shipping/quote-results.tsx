"use client";

import React, { FC, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/button";
import { formatCurrency } from "@/utils/currency-formatter";
import type { QuoteNotice, Rate, RouteFootnote as Footnote } from "@/types/shipping";
import { displayPrice } from "@/utils/price";
import { useAuthStore } from "@/store/auth-store";
import { useSiteLocale } from "@/hooks/use-site-locale";
import {
  savePendingQuote,
  type PendingQuoteDraft,
} from "@/utils/pending-quote";
import PriceSummary from "./price-summary";
import RouteFootnote from "./route-footnote";
import QuoteNotices, { needsQuoteRequest } from "./quote-notices";

interface QuoteResultsProps {
  rates?: Rate[];
  errors?: { details?: string }[];
  notices?: QuoteNotice[];
  footnote?: Footnote;
  reverseChargeFootnote?: Footnote;
  /** Preferred currency; the quote already carries every offered one. */
  currency?: string;
  /** True once a quote has come back, even with no rates. */
  hasResult: boolean;
  isLoading: boolean;
  onReviewAddresses: () => void;
  /** Quote details to persist across signup/login/onboarding. */
  draftContext?: Omit<
    PendingQuoteDraft,
    "selectedServiceType" | "selectedServiceName" | "createdAt"
  >;
}

const panelClass = "rounded-3xl border border-gray-200 bg-white p-5 sm:p-6";

const priceOf = (rate: Rate, currency?: string): string => {
  const price = displayPrice(rate, currency);
  return formatCurrency(price.total, price.currency);
};

/**
 * Shipping options for the instant quote: pick one, then continue to booking.
 * Booking needs an account, so "Continue" leads to registration.
 */
const QuoteResults: FC<QuoteResultsProps> = ({
  rates = [],
  errors = [],
  notices,
  footnote,
  reverseChargeFootnote,
  currency,
  hasResult,
  isLoading,
  onReviewAddresses,
  draftContext,
}) => {
  const [selected, setSelected] = useState(0);
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => Boolean(s.user));
  const { locale } = useSiteLocale();
  const isPl = locale === "pl";

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(panelClass, "flex flex-col gap-4")}
      >
        <div className="flex items-center gap-3">
          <LoaderCircle className="h-5 w-5 animate-spin text-brand-blue" aria-hidden="true" />
          <span className="text-[15px] font-semibold text-gray-900">
            {isPl
              ? "Obliczanie stawek w naszych sieciach kurierskich…"
              : "Calculating rates across our courier networks…"}
          </span>
        </div>
        <div className="flex animate-pulse flex-col gap-3" aria-hidden="true">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-4"
            >
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-4 w-40 rounded bg-gray-200" />
                <div className="h-3 w-64 max-w-full rounded bg-gray-200" />
              </div>
              <div className="h-6 w-20 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!hasResult) {
    return (
      <div className={cn(panelClass, "flex flex-col items-center gap-3 py-12 text-center")}>
        <CircleAlert className="h-10 w-10 text-gray-300" aria-hidden="true" />
        <p className="m-0 max-w-[280px] text-gray-500">
          {isPl
            ? "Wypełnij formularz, aby zobaczyć dostępne opcje wysyłki."
            : "Fill out the form to see your shipping options."}
        </p>
      </div>
    );
  }

  if (rates.length === 0 && needsQuoteRequest(notices)) {
    return (
      <div className={cn(panelClass, "flex flex-col gap-4")}>
        <QuoteNotices notices={notices} />
      </div>
    );
  }

  if (rates.length === 0) {
    return (
      <div className={cn(panelClass, "flex flex-col gap-4")}>
        <h2 className="m-0 font-satoshi text-xl font-bold text-gray-900">
          {isPl ? "Brak dostępnych stawek" : "No rates found"}
        </h2>
        <p className="m-0 text-sm leading-relaxed text-gray-600">
          {isPl
            ? "Nie udało się pobrać stawek wysyłki dla tego adresu. Zazwyczaj oznacza to niepełny lub nierozpoznany adres."
            : "We couldn't retrieve shipping rates for this address. This usually happens if the address is incomplete or unrecognized by our carriers."}
        </p>
        {errors.length > 0 && (
          <div className="rounded-xl bg-warning-bg p-4 text-left text-xs text-warning-fg">
            {errors.map((err, i) => (
              <p key={i} className="m-0">
                {err.details}
              </p>
            ))}
          </div>
        )}
        <Button variant="outline" onClick={onReviewAddresses}>
          {isPl ? "Sprawdź adresy" : "Review Addresses"}
        </Button>
      </div>
    );
  }

  const chosen = rates[Math.min(selected, rates.length - 1)];

  return (
    <section aria-labelledby="opt-h" className="flex flex-col gap-4">
      <h2 id="opt-h" className="m-0 font-satoshi text-xl font-bold leading-7 text-gray-900">
        {isPl
          ? `${rates.length} ${rates.length === 1 ? "opcja" : "opcje"} dla Twojej przesyłki`
          : `${rates.length} ${rates.length === 1 ? "option" : "options"} for your shipment`}
      </h2>
      <div role="radiogroup" aria-labelledby="opt-h" className={cn(panelClass, "flex flex-col gap-3")}>
        {rates.map((rate, index) => {
          const isSelected = rate === chosen;
          return (
            <button
              key={`${rate.serviceType}-${index}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(index)}
              className={cn(
                "flex items-start justify-between gap-4 rounded-2xl p-4 text-left",
                isSelected
                  ? "border-2 border-brand-blue bg-brand-blue-tint"
                  : "border border-gray-200 bg-white hover:border-brand-blue/50",
              )}
            >
              <span className="flex flex-col gap-1">
                <strong className="text-base font-bold text-gray-900">{rate.serviceName}</strong>
                {rate.deliveryDescription && (
                  <span className="text-sm text-gray-600">{rate.deliveryDescription}</span>
                )}
              </span>
              <span className="whitespace-nowrap text-xl font-extrabold text-gray-900">
                {priceOf(rate, currency)}
              </span>
            </button>
          );
        })}
      </div>
      <QuoteNotices notices={notices} />
      <div className={cn(panelClass, "flex flex-col gap-4")}>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-gray-500">
            {isPl ? "Wybrano:" : "Selected:"} {chosen.serviceName}
          </span>
          <span className="text-[28px] font-extrabold leading-[34px] text-gray-900">{priceOf(chosen, currency)}</span>
        </div>
        <PriceSummary price={displayPrice(chosen, currency)} showVat={false} />
        <RouteFootnote footnote={footnote} reverseCharge={reverseChargeFootnote} />
        <span className="text-xs leading-relaxed text-gray-500">
          {isPl
            ? "Cena jest całkowita. Stawka VAT zostanie potwierdzona przy rezerwacji na podstawie danych rozliczeniowych."
            : "The price is all-inclusive. VAT is confirmed at booking from your billing details."}
        </span>
        <span className="text-[13px] leading-[18px] text-gray-500">
          {isPl
            ? "Rezerwacja wymaga bezpłatnego konta. Ceny są utrzymywane przez ograniczony czas, a następnie odświeżane."
            : "Booking needs a free account. Prices are held for a limited time, then refreshed."}
        </span>
        <button
          type="button"
          onClick={() => {
            if (draftContext) {
              savePendingQuote({
                ...draftContext,
                currency: displayPrice(chosen, currency).currency,
                selectedServiceType: chosen.serviceType,
                selectedServiceName: chosen.serviceName,
              });
            }
            const target = "/app/shipments/new?source=quote";
            if (isAuthenticated) {
              router.push(target);
            } else {
              router.push(`/register?redirect=${encodeURIComponent(target)}`);
            }
          }}
          className="inline-flex h-[52px] items-center justify-center rounded-xl bg-brand-blue px-6 text-base font-bold text-white no-underline hover:bg-brand-blue-dark cursor-pointer"
        >
          {isPl ? "Przejdź do rezerwacji" : "Continue to booking"}
        </button>
      </div>
    </section>
  );
};

export default QuoteResults;
