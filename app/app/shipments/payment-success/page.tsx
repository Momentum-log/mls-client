"use client";

import React, { useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  Download,
  FileText,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { usePaymentInvoice } from "@/hooks/payments/use-payments";
import { useGetShipment } from "@/hooks/shipments/use-shipments";
import { isAwaitingManualLabel } from "@/utils/shipment-status";
import { formatMoney, formatShipmentRoute } from "@/components/dashboard/dashboard-utils";

/**
 * Payment Success Page matching PaymentStates.dc.html (2b Success):
 * Green confirmation header, label-preparation info banner, 3-step "What happens next",
 * paid invoice summary, and Go to shipment / Download receipt actions.
 */
export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const shipmentId = searchParams.get("shipmentId");
  const invoiceId = searchParams.get("invoiceId");
  const paymentMethod = searchParams.get("paymentMethod") || "PayU";

  const {
    data: invoice,
    isLoading,
    error: invoiceError,
  } = usePaymentInvoice(invoiceId || "", Boolean(invoiceId));

  const { data: shipment } = useGetShipment(shipmentId ?? "");
  const manualLabel = isAwaitingManualLabel(shipment?.shipmentStatus ?? "");

  const handleReturnToDashboard = useCallback(() => {
    router.push("/app/dashboard");
  }, [router]);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto py-8 space-y-4 animate-pulse">
        <div className="h-44 bg-gray-200/70 rounded-3xl" />
        <div className="h-64 bg-gray-200/70 rounded-3xl" />
      </div>
    );
  }

  if (invoiceError || !invoice) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <div className="bg-white border border-gray-200 rounded-3xl p-8 flex flex-col items-center gap-4">
          <span className="w-12 h-12 rounded-[14px] bg-danger-bg text-danger-fg inline-flex items-center justify-center">
            <AlertCircle className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="font-sans text-xl font-bold text-gray-900">
            Something went wrong
          </h1>
          <p className="text-sm text-gray-600">
            {invoiceError?.message ||
              "We could not retrieve your payment confirmation."}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2 w-full">
            <Button
              onClick={handleReturnToDashboard}
              variant="primary"
              className="flex-1"
            >
              Dashboard
            </Button>
            {shipmentId && (
              <Button
                onClick={() => router.push(`/app/shipments/${shipmentId}`)}
                variant="outline"
                className="flex-1"
              >
                View shipment
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const refLine = [
    shipment?.customTrackingNumber || shipmentId,
    shipment ? formatShipmentRoute(shipment) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="max-w-2xl mx-auto py-4">
      <section
        aria-labelledby="payment-ok-h"
        className="bg-white border border-gray-200 rounded-3xl overflow-hidden"
      >
        {/* Confirmation header */}
        <div className="p-8 bg-eco-bg border-b border-success-bg flex flex-col items-center text-center gap-3">
          <span className="w-16 h-16 rounded-full bg-success-fg text-white inline-flex items-center justify-center">
            <Check className="w-8 h-8" strokeWidth={2.6} aria-hidden="true" />
          </span>
          <h1
            id="payment-ok-h"
            className="font-sans text-2xl md:text-[28px] font-bold leading-9 text-gray-900"
          >
            Payment received. You&apos;re booked.
          </h1>
          {refLine && (
            <span className="font-mono text-sm font-semibold text-gray-700">
              {refLine}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-6 md:p-8 flex flex-col gap-5">
          {/* Info banner */}
          <div className="flex gap-3.5 p-4 rounded-2xl bg-info-bg text-info-fg">
            <FileText
              className="w-[22px] h-[22px] shrink-0 mt-0.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span className="text-sm leading-5">
              <strong>
                {manualLabel
                  ? "Our team is preparing your label."
                  : "Your label is being prepared."}
              </strong>{" "}
              {manualLabel
                ? "We'll email your label as an attachment and add it to your shipment page as soon as it's ready."
                : "Once it's ready you can print it and choose how to send the parcel. We'll email your label too."}
            </span>
          </div>

          {/* 3-step What happens next */}
          <div className="flex flex-col gap-3">
            <h2 className="font-sans text-[17px] font-bold text-gray-900">
              What happens next
            </h2>
            <ol className="flex flex-col gap-3 text-[15px] leading-[22px] text-gray-700">
              <li className="flex items-start gap-3">
                <span className="w-[26px] h-[26px] rounded-full bg-brand-yellow text-foreground inline-flex items-center justify-center text-[13px] font-extrabold shrink-0">
                  1
                </span>
                <span>
                  We prepare your label and email it to you as a PDF attachment.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-[26px] h-[26px] rounded-full bg-gray-100 text-gray-700 inline-flex items-center justify-center text-[13px] font-extrabold shrink-0">
                  2
                </span>
                <span>
                  {manualLabel
                    ? "We confirm your chosen courier pickup or drop-off details."
                    : "Book a courier pickup or find a drop-off point."}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-[26px] h-[26px] rounded-full bg-gray-100 text-gray-700 inline-flex items-center justify-center text-[13px] font-extrabold shrink-0">
                  3
                </span>
                <span>Print, attach, hand over. Then track it to the door.</span>
              </li>
            </ol>
          </div>

          {/* Paid invoice summary */}
          <div className="flex flex-col gap-2 p-4 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between gap-2 text-sm font-semibold text-gray-900">
              <span>Invoice {invoice.invoiceNumber}</span>
              <StatusBadge kind="invoice" status="PAID" small />
            </div>
            <div className="flex items-center justify-between gap-2 text-sm text-gray-600">
              <span>
                {[shipment?.serviceName, paymentMethod].filter(Boolean).join(" · ")}
              </span>
              <strong className="font-bold text-gray-900 tabular-nums">
                {formatMoney(invoice.totalGrossAmount, invoice.currency || "PLN")}
              </strong>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3 pt-1">
            {shipmentId && (
              <Link href={`/app/shipments/${shipmentId}`}>
                <Button
                  variant="primary"
                  size="lg"
                  iconLeft={<Package strokeWidth={2} />}
                >
                  Go to shipment
                </Button>
              </Link>
            )}
            <Link href={`/app/invoices/${invoice.invoiceId}`}>
              <Button
                variant="outline"
                size="lg"
                iconLeft={<Download strokeWidth={2} />}
              >
                Download receipt
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
