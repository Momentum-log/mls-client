"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  ReceiptText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupportButtons } from "@/components/ui/support-buttons";
import FulfillmentPanel from "@/components/shipment/fulfillment-panel";
import {
  canManageFulfillment,
  isAwaitingManualLabel,
  isLabelPending,
  isShipmentStatus,
  isUnpaid,
  needsSupport,
} from "@/utils/shipment-status";
import { cn } from "@/utils/cn";

/**
 * Status-driven next-step copy matching StatusMap.dc.html.
 */
export function getNextStepHeadline(status: string): {
  headline: string;
  body?: string;
  tone: "brand" | "warning" | "danger" | "success" | "neutral";
} {
  switch (status.toUpperCase()) {
    case "CREATED":
      return {
        headline: "Pay to confirm your booking",
        body: "Complete payment on your invoice before it expires to generate your shipping label.",
        tone: "warning",
      };
    case "PAYMENT_FAILED":
      return {
        headline: "Your payment didn’t go through",
        body: "Retry payment from your invoice to confirm this shipment.",
        tone: "danger",
      };
    case "PAID":
      return {
        headline: "Booked. Your label is on its way",
        body: "We’re generating your shipping label now. Once ready, you can book pickup or drop it off.",
        tone: "brand",
      };
    case "LABEL_PENDING":
      return {
        headline: "Our team is preparing your label",
        body: "We’re booking your label with the carrier and will notify you as soon as it’s ready.",
        tone: "brand",
      };
    case "AWAITING_FULFILLMENT":
      return {
        headline: "Choose how the parcel leaves you",
        tone: "brand",
      };
    case "PICKUP_SCHEDULED":
      return {
        headline: "Courier pickup booked",
        body: "Have your labelled parcel ready during the scheduled pickup window.",
        tone: "brand",
      };
    case "AWAITING_DROPOFF":
      return {
        headline: "Bring it to a drop-off point",
        body: "Print your label, attach it flat on the largest side, and hand the parcel in at a drop-off point.",
        tone: "brand",
      };
    case "AWAITING_MLS_COLLECTION":
      return {
        headline: "Momentum will collect it",
        body: "Check your collection details and pay any collection fee if due.",
        tone: "brand",
      };
    case "AT_HUB":
    case "AWAITING_HUB_CONFIRMATION":
    case "LEG2_PENDING":
    case "LEG2_CREATED":
      return {
        headline: "At the Łódź sorting centre",
        body: "Your parcel is moving through our hub on its way to the destination.",
        tone: "brand",
      };
    case "IN_TRANSIT":
      return {
        headline: "On its way",
        body: "Follow the live carrier events below.",
        tone: "brand",
      };
    case "DELIVERED":
      return {
        headline: "Delivered",
        body: "This parcel has arrived. You can duplicate this shipment or view its invoice below.",
        tone: "success",
      };
    case "COMPLETED":
      return {
        headline: "Completed",
        body: "This shipment is complete. You can duplicate it or view its invoice anytime.",
        tone: "success",
      };
    case "CANCELLED":
      return {
        headline: "Cancelled",
        body: "This shipment was cancelled. You can duplicate its details to book a new one.",
        tone: "neutral",
      };
    case "CREATION_FAILED":
      return {
        headline: "We couldn’t create this shipment",
        body: "Reach our support team with your reference and we’ll resolve this right away.",
        tone: "danger",
      };
    case "FAILED":
    default:
      return {
        headline: "Something went wrong",
        body: "Reach our support team with your reference so we can help.",
        tone: "danger",
      };
  }
}

/**
 * Props for the Shipment Detail NextStepCard component.
 */
export interface NextStepCardProps {
  shipmentId: string;
  shipmentStatus: string;
  trackingNumber: string | null;
  invoiceId?: string;
  hasLabel: boolean;
  scheduledPickupDate?: string | null;
  pickupReadyTime?: string | null;
  pickupCloseTime?: string | null;
  pickupConfirmationCode?: string | null;
  pickupLocationCode?: string | null;
  isMissedPickup?: boolean;
  isVerifyingCollectionFee?: boolean;
  onOpenInvoice?: () => void;
  onDuplicate?: () => void;
}

/**
 * Primary "Your next step" card at the top of Shipment Detail (ShipmentDetail.dc.html,
 * StatusMap.dc.html, Proposal §9.6).
 */
export function NextStepCard({
  shipmentId,
  shipmentStatus,
  trackingNumber,
  invoiceId,
  hasLabel,
  scheduledPickupDate,
  pickupReadyTime,
  pickupCloseTime,
  pickupConfirmationCode,
  pickupLocationCode,
  isMissedPickup,
  isVerifyingCollectionFee,
  onOpenInvoice,
  onDuplicate,
}: NextStepCardProps) {
  const step = getNextStepHeadline(shipmentStatus);
  const showFulfillment =
    canManageFulfillment(shipmentStatus) ||
    isLabelPending(shipmentStatus) ||
    isAwaitingManualLabel(shipmentStatus);

  const borderClass =
    step.tone === "danger"
      ? "border-danger"
      : step.tone === "warning"
        ? "border-brand-yellow"
        : step.tone === "success"
          ? "border-success"
          : step.tone === "neutral"
            ? "border-gray-200"
            : "border-brand-blue";

  const headerBgClass =
    step.tone === "danger"
      ? "bg-danger-bg"
      : step.tone === "warning"
        ? "bg-warning-bg"
        : step.tone === "success"
          ? "bg-eco-bg"
          : step.tone === "neutral"
            ? "bg-gray-50"
            : "bg-brand-blue-tint";

  const eyebrowClass =
    step.tone === "danger"
      ? "text-danger-fg"
      : step.tone === "warning"
        ? "text-warning-fg"
        : step.tone === "success"
          ? "text-success-fg"
          : step.tone === "neutral"
            ? "text-gray-600"
            : "text-brand-blue";

  return (
    <section
      aria-labelledby="next-step-h"
      className={cn(
        "bg-white border-2 rounded-3xl overflow-hidden",
        borderClass,
      )}
    >
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 px-6 py-5",
          headerBgClass,
        )}
      >
        <div className="flex flex-col gap-0.5">
          <span
            className={cn(
              "text-xs font-bold uppercase tracking-[0.15em]",
              eyebrowClass,
            )}
          >
            Your next step
          </span>
          <h2
            id="next-step-h"
            className="font-sans text-xl md:text-[22px] font-bold leading-7 text-gray-900"
          >
            {step.headline}
          </h2>
        </div>

        {/* Quick top-level action buttons for non-fulfillment states */}
        {isUnpaid(shipmentStatus) && (
          <div className="flex items-center gap-2">
            {invoiceId ? (
              <Link href={`/app/invoices/${invoiceId}`}>
                <Button
                  variant="primary"
                  size="sm"
                  iconLeft={<CreditCard strokeWidth={2} />}
                >
                  {shipmentStatus === "PAYMENT_FAILED" ? "Pay again" : "Pay now"}
                </Button>
              </Link>
            ) : (
              onOpenInvoice && (
                <Button
                  variant="primary"
                  size="sm"
                  iconLeft={<CreditCard strokeWidth={2} />}
                  onClick={onOpenInvoice}
                >
                  Open invoice
                </Button>
              )
            )}
          </div>
        )}

        {(shipmentStatus === "DELIVERED" ||
          shipmentStatus === "COMPLETED" ||
          shipmentStatus === "CANCELLED") && (
          <div className="flex flex-wrap items-center gap-2">
            {onDuplicate && (
              <Button
                variant="outline"
                size="sm"
                iconLeft={<Copy strokeWidth={2} />}
                onClick={onDuplicate}
              >
                Duplicate
              </Button>
            )}
            {invoiceId && shipmentStatus !== "CANCELLED" && (
              <Link href={`/app/invoices/${invoiceId}`}>
                <Button
                  variant="ghost"
                  size="sm"
                  iconLeft={<ReceiptText strokeWidth={2} />}
                >
                  Invoice
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col gap-4">
        {isVerifyingCollectionFee && (
          <div className="border border-brand-blue/20 bg-brand-blue-tint p-4 rounded-2xl flex items-center gap-3">
            <Loader2
              className="w-5 h-5 text-brand-blue animate-spin shrink-0"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-gray-700">
              Confirming your collection fee payment...
            </p>
          </div>
        )}

        {isMissedPickup && (
          <div className="border border-danger-tint bg-danger-bg p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="w-5 h-5 text-danger shrink-0 mt-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
              <div>
                <h3 className="font-sans text-sm font-bold text-danger-fg">
                  Courier pickup missed
                </h3>
                <p className="text-xs text-danger-fg/90 mt-0.5">
                  The scheduled pickup window passed without collection. Contact
                  support to reschedule or drop off your parcel.
                </p>
              </div>
            </div>
            <a
              href="#support-center"
              className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger-fg transition-colors shrink-0"
            >
              Contact support
            </a>
          </div>
        )}

        {step.body && !showFulfillment && (
          <p className="text-[15px] leading-[22px] text-gray-700">{step.body}</p>
        )}

        {(needsSupport(shipmentStatus) || shipmentStatus === "FAILED") && (
          <SupportButtons
            trackingNumber={trackingNumber}
            channels={["whatsapp", "email", "call"]}
            variant="grid"
          />
        )}

        {shipmentStatus === "IN_TRANSIT" && trackingNumber && (
          <div className="flex items-center gap-2">
            <Link
              href={`/app/track?code=${encodeURIComponent(trackingNumber)}`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:text-brand-blue-dark"
            >
              <MapPin className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>Open in Track view</span>
            </Link>
          </div>
        )}

        {showFulfillment && isShipmentStatus(shipmentStatus) && (
          <FulfillmentPanel
            shipmentId={shipmentId}
            shipmentStatus={shipmentStatus}
            invoiceId={invoiceId}
            scheduledPickupDate={scheduledPickupDate}
            pickupReadyTime={pickupReadyTime}
            pickupCloseTime={pickupCloseTime}
            pickupConfirmationCode={pickupConfirmationCode}
            pickupLocationCode={pickupLocationCode}
            hasLabel={hasLabel}
          />
        )}
      </div>

      {hasLabel &&
        !["IN_TRANSIT", "DELIVERED", "COMPLETED", "CANCELLED"].includes(
          shipmentStatus.toUpperCase(),
        ) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 px-6 py-4 border-t border-gray-100 bg-gray-50 text-[13px] font-medium text-gray-700">
            <span className="font-bold text-gray-900">Before handover:</span>
            <span>1 · Print the label</span>
            <span>2 · Attach it flat on the largest side</span>
            <span>3 · Hand it over or drop it off</span>
          </div>
        )}
    </section>
  );
}
