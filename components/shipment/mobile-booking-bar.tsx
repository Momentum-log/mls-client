"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, X } from "lucide-react";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/currency-formatter";
import type { SupportedCurrency } from "@/types/country";

/**
 * Props for the phone-width booking header and progress bar (NewShipmentMobile.dc.html).
 */
export interface MobileBookingHeaderProps {
  currentStepIndex: number;
  totalSteps: number;
  onBack?: () => void;
}

/**
 * Phone-width segmented progress bar matching NewShipmentMobile.dc.html (Proposal §9.5).
 */
export function MobileBookingHeader({
  currentStepIndex,
  totalSteps,
  onBack,
}: MobileBookingHeaderProps) {
  return (
    <div className="lg:hidden flex items-center gap-2 pb-3 mb-4 border-b border-gray-200">
      <button
        type="button"
        onClick={onBack}
        disabled={!onBack || currentStepIndex <= 1}
        aria-label="Previous step"
        className="w-11 h-11 rounded-xl bg-gray-100 text-foreground inline-flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
      >
        <ChevronLeft className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
      </button>

      <div className="flex-1 flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-gray-500">
          Step {currentStepIndex} of {totalSteps}
        </span>
        <div
          aria-hidden="true"
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: totalSteps }, (_, idx) => {
            const n = idx + 1;
            return (
              <span
                key={n}
                className={cn(
                  "h-1 rounded-full",
                  n < currentStepIndex
                    ? "bg-brand-blue"
                    : n === currentStepIndex
                      ? "bg-brand-yellow"
                      : "bg-gray-200",
                )}
              />
            );
          })}
        </div>
      </div>

      <Link
        href="/app/dashboard"
        aria-label="Close and save draft"
        className="w-11 h-11 rounded-xl inline-flex items-center justify-center text-gray-600 hover:bg-gray-100 shrink-0"
      >
        <X className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
      </Link>
    </div>
  );
}

/**
 * Props for the phone-width sticky bottom review bar.
 */
export interface MobileBookingFooterProps {
  totalPrice?: number | null;
  currency: SupportedCurrency;
  canReview: boolean;
  onOpenSummary: () => void;
}

/**
 * Sticky mobile footer showing the live price and Review CTA once a tier is selected.
 */
export function MobileBookingFooter({
  totalPrice,
  currency,
  canReview,
  onOpenSummary,
}: MobileBookingFooterProps) {
  if (typeof totalPrice !== "number") return null;

  return (
    <div className="lg:hidden fixed inset-x-0 bottom-[68px] z-20 px-4 py-3 bg-white border-t border-gray-200 shadow-lg flex items-center justify-between gap-3">
      <div className="flex flex-col">
        <span className="text-xs font-medium text-gray-500">
          Total incl. 23% VAT
        </span>
        <strong className="font-sans text-xl font-extrabold leading-6 text-gray-900 tabular-nums">
          {formatCurrency(totalPrice, currency)}
        </strong>
      </div>
      {canReview && (
        <button
          type="button"
          onClick={onOpenSummary}
          className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-brand-blue text-white text-[15px] font-bold hover:bg-brand-yellow hover:text-foreground hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)] transition-all duration-200 cursor-pointer"
        >
          <span>Review and pay</span>
          <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
