"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import {
  VerticalTimeline,
  type TimelineStep,
} from "@/components/shipment/vertical-timeline";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/utils/currency-formatter";
import { totalPackageWeight } from "@/utils/package-weight";
import type { Address, Package } from "@/store/shipment-store";
import type { SupportedCurrency } from "@/types/country";

/**
 * Props for the New Shipment right-hand summary sidebar.
 */
export interface BookingSidebarProps {
  steps: TimelineStep[];
  sender: Address | null;
  recipient: Address | null;
  packages: Package[];
  selectedTierLabel?: string;
  totalPrice?: number | null;
  currency: SupportedCurrency;
  canReview: boolean;
  onOpenSummary: () => void;
}

/**
 * Desktop right-hand column on `/app/shipments/new` matching NewShipment.dc.html:
 * vertical progress timeline, live shipment summary, dashed Extra cover (Planned) slot,
 * total incl. 23% VAT, and Save and review CTA.
 */
export function BookingSidebar({
  steps,
  sender,
  recipient,
  packages,
  selectedTierLabel,
  totalPrice,
  currency,
  canReview,
  onOpenSummary,
}: BookingSidebarProps) {
  const routeLabel =
    sender?.city && recipient?.city
      ? `${sender.city} → ${recipient.city}`
      : sender?.city
        ? `${sender.city} → …`
        : "Not set yet";

  const weight = totalPackageWeight(packages);
  const pkgLabel =
    packages.length > 0
      ? `${packages.length} · ${Number(weight.toFixed(1))} kg`
      : "Not set yet";

  return (
    <aside
      aria-labelledby="booking-summary-h"
      className="hidden lg:flex w-[320px] shrink-0 flex-col gap-4 sticky top-7"
    >
      {/* Progress timeline */}
      <div className="bg-white border border-gray-200 rounded-3xl p-5">
        <VerticalTimeline steps={steps} />
      </div>

      {/* Live summary */}
      <div className="bg-white border border-gray-200 rounded-3xl p-5 flex flex-col gap-3.5">
        <h2
          id="booking-summary-h"
          className="font-sans text-[17px] font-bold leading-6 text-gray-900"
        >
          Summary
        </h2>

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-gray-500">Route</dt>
          <dd className="text-right font-semibold text-gray-900 truncate">
            {routeLabel}
          </dd>

          <dt className="text-gray-500">Packages</dt>
          <dd className="text-right font-semibold text-gray-900">{pkgLabel}</dd>

          <dt className="text-gray-500">Service</dt>
          <dd className="text-right font-semibold text-gray-900">
            {selectedTierLabel || "Choose in step 5"}
          </dd>

          <dt className="text-gray-500">Insurance</dt>
          <dd className="text-right font-semibold text-gray-900">
            Standard, included
          </dd>
        </dl>

        {/* Extra cover slot (DESIGN-HANDOFF §5 / Open Question 6) */}
        <div className="flex flex-col gap-1.5 p-3.5 rounded-[14px] border border-dashed border-accent-light bg-accent-light/10">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-sm font-bold text-gray-900">
              Extra cover for valuable goods
            </strong>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-accent-light/30 text-accent-dark shrink-0">
              Planned
            </span>
          </div>
          <span className="text-[13px] leading-[18px] text-gray-600">
            Re-declare the value, flat fee [€30–€50]. Slot reserved here and in
            step 3.
          </span>
        </div>

        {/* Total */}
        <div className="pt-3 border-t border-gray-100 flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-gray-600">Total</span>
          <span className="font-sans text-[26px] font-extrabold leading-8 text-gray-900 tabular-nums">
            {typeof totalPrice === "number"
              ? formatCurrency(totalPrice, currency)
              : "—"}
          </span>
        </div>
        <span className="-mt-2 text-xs text-gray-500 text-right">
          incl. applicable VAT
        </span>

        {canReview ? (
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            iconLeft={<CheckCircle2 strokeWidth={2} />}
            onClick={onOpenSummary}
          >
            Review and pay
          </Button>
        ) : (
          <button
            type="button"
            disabled
            className="h-12 w-full rounded-xl bg-gray-200 text-gray-600 text-[15px] font-bold cursor-not-allowed"
          >
            Save and review (after billing)
          </button>
        )}
      </div>
    </aside>
  );
}
