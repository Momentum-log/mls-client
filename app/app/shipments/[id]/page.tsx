"use client";

import React, { useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AxiosError } from "axios";
import {
  ArrowLeft,
  Copy,
  Download,
  ExternalLink,
  Info,
  Package,
  ReceiptText,
  Share,
} from "lucide-react";
import { useGetShipment } from "@/hooks/shipments/use-shipments";
import { useDuplicateShipment } from "@/hooks/shipments/use-duplicate-shipment";
import { useCollectionFeeReturn } from "@/hooks/shipments/use-collection-fee-return";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { deepTransformData } from "@/utils/data-transform";
import TrackingOverview from "@/components/tracking/TrackingOverview";
import TrackingTimelineView from "@/components/tracking/TrackingTimelineView";
import { TrackingResponse } from "@/types/shipping";
import { InvoiceDrawer, UpdateShipmentModal } from "@/components/invoice";
import { CreateShipmentResponse } from "@/types/invoice";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { SupportButtons } from "@/components/ui/support-buttons";
import CopyButton from "@/components/ui/copy-button";
import ShipmentCancellation from "@/components/shipment/shipment-cancellation";
import { NextStepCard } from "@/components/shipment/next-step-card";
import { getLabelLinkProps, isServerLabelPath } from "@/utils/label-link";
import { downloadShipmentLabel } from "@/api/shipments";
import { hasNoJourney } from "@/utils/shipment-status";
import { formatMoney, formatShipmentRoute } from "@/components/dashboard/dashboard-utils";

/**
 * Signed-in Shipment Detail page matching ShipmentDetail.dc.html:
 * Header with tracking ref + StatusBadge + Share/Label actions, status-driven
 * "Your next step" card, tracking timeline, shipment details, documents, help, and cancellation.
 */
export default function ShipmentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { data: rawData, isLoading, error } = useGetShipment(id);
  const { duplicateShipment } = useDuplicateShipment();
  const { user } = useAuth();
  const { addToast } = useToast();
  const { isVerifying: isVerifyingCollectionFee } = useCollectionFeeReturn(
    rawData?.id,
  );

  const [isInvoiceDrawerOpen, setIsInvoiceDrawerOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const handleUpdateSuccess = useCallback(
    (data: CreateShipmentResponse) => {
      if (data?.shipmentId) {
        localStorage.setItem("lastShipmentId", data.shipmentId);
      }
      if (data?.invoice?.id) {
        router.push(`/app/invoices/${data.invoice.id}`);
      }
    },
    [router],
  );

  const { shipment, trackingResponse } = useMemo(() => {
    if (!rawData) return { shipment: null, trackingResponse: null };
    const cleanedData = deepTransformData(rawData);

    if (hasNoJourney(cleanedData.shipmentStatus)) {
      return { shipment: cleanedData, trackingResponse: null };
    }

    const trackingData = cleanedData.tracking;
    const tr: TrackingResponse | null = trackingData
      ? {
          trackingNumber:
            trackingData.trackingNumber ||
            cleanedData.customTrackingNumber ||
            cleanedData.carrierTrackingNumber ||
            "",
          carrier: cleanedData.carrier?.name || "MLS",
          carrierStatus: trackingData.status || "TRACKING_NOT_AVAILABLE",
          shipmentStatus: cleanedData.shipmentStatus,
          timeline: trackingData.timeline || [],
          shipment: cleanedData,
        }
      : null;

    return { shipment: cleanedData, trackingResponse: tr };
  }, [rawData]);

  const [isDownloadingLabel, setIsDownloadingLabel] = useState(false);

  const handleShareTracking = () => {
    const tracking = shipment?.customTrackingNumber || id;
    const url = `${window.location.origin}/track-shipment/${encodeURIComponent(tracking)}?view=public`;
    navigator.clipboard.writeText(url);
    addToast({
      message: "Public tracking link copied to clipboard",
      type: "success",
    });
  };

  const handleDownloadLabel = async () => {
    if (!shipment || isDownloadingLabel) return;
    setIsDownloadingLabel(true);
    try {
      const blob = await downloadShipmentLabel(shipment.id);
      const url = URL.createObjectURL(blob);
      const ref = shipment.customTrackingNumber || shipment.id;
      const link = document.createElement("a");
      link.href = url;
      link.download = `MLS-${ref}.pdf`.toUpperCase();
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      addToast({
        message: "Could not download the shipping label. Please try again.",
        type: "error",
      });
    } finally {
      setIsDownloadingLabel(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-5 w-32 bg-gray-200 rounded" />
        <div className="h-14 w-80 bg-gray-200 rounded-xl" />
        <div className="h-48 w-full bg-gray-200/70 rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 h-64 bg-gray-200/70 rounded-3xl" />
          <div className="h-64 bg-gray-200/70 rounded-3xl" />
        </div>
      </div>
    );
  }

  const errorStatus = (error as AxiosError | null)?.response?.status;
  if (errorStatus === 404) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center">
        <div className="bg-white border border-gray-200 p-8 rounded-3xl flex flex-col items-center gap-4">
          <span className="w-12 h-12 rounded-[14px] bg-gray-100 text-gray-600 inline-flex items-center justify-center">
            <Info className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="font-sans text-xl font-bold text-gray-900">
            Not in your account
          </h1>
          <p className="text-sm text-gray-600">
            We couldn&apos;t find this shipment among yours. If it&apos;s a
            tracking number someone shared with you, you can still follow it on
            the public tracking page.
          </p>
          <Link href={`/track-shipment/${encodeURIComponent(id)}?view=public`}>
            <Button variant="primary">Track publicly</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center">
        <div className="bg-danger-bg border border-danger-tint p-8 rounded-3xl flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-[14px] bg-danger-tint text-danger-fg inline-flex items-center justify-center">
            <Info className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="font-sans text-xl font-bold text-danger-fg">
            Shipment not found
          </h1>
          <p className="text-sm text-danger-fg/90">
            {error instanceof Error
              ? error.message
              : "We couldn't retrieve the details for this shipment. Please verify the reference and try again."}
          </p>
        </div>
      </div>
    );
  }

  const trackingNumber =
    shipment.customTrackingNumber || shipment.carrierTrackingNumber || shipment.id;
  const bookedDate = new Date(shipment.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
  const pkgCount = shipment.packages?.length || 1;
  const weightLabel = shipment.weight?.value
    ? `${shipment.weight.value} ${shipment.weight.units || "kg"}`
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Back link */}
      <Link
        href="/app/shipments"
        className="self-start inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-brand-blue-dark"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        <span>My shipments</span>
      </Link>

      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl md:text-[28px] font-bold leading-9 tracking-tight text-gray-900">
              {trackingNumber}
            </h1>
            {shipment.customTrackingNumber && (
              <CopyButton
                text={shipment.customTrackingNumber}
                tooltipText="Copy tracking number"
              />
            )}
            <StatusBadge status={shipment.shipmentStatus} />
          </div>
          <p className="text-[15px] font-medium text-gray-700">
            {formatShipmentRoute(shipment)} · {pkgCount}{" "}
            {pkgCount === 1 ? "package" : "packages"}
            {weightLabel ? ` · ${weightLabel}` : ""}
            {shipment.serviceName ? ` · ${shipment.serviceName}` : ""} · booked{" "}
            {bookedDate}
          </p>
          {shipment.carrierTrackingNumber &&
            shipment.carrierTrackingNumber !== shipment.customTrackingNumber && (
              <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                <span>
                  Carrier tracking:{" "}
                  <strong className="font-mono text-gray-900">
                    {shipment.carrierTrackingNumber}
                  </strong>
                </span>
                <CopyButton
                  text={shipment.carrierTrackingNumber}
                  tooltipText="Copy carrier tracking number"
                />
              </div>
            )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShareTracking}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-foreground hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <Share className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>Share public tracking</span>
          </button>

          {shipment.labelUrl &&
            (isServerLabelPath(shipment.labelUrl) ? (
              <button
                type="button"
                onClick={handleDownloadLabel}
                disabled={isDownloadingLabel}
                className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-foreground hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>{isDownloadingLabel ? "Downloading…" : "Label PDF"}</span>
              </button>
            ) : (
              <a
                {...getLabelLinkProps(
                  shipment.labelUrl,
                  shipment.customTrackingNumber,
                )}
                className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-foreground hover:bg-gray-50 transition-colors"
              >
                <Download className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>Label PDF</span>
              </a>
            ))}

          {shipment.carrierTrackingUrl && (
            <a
              href={shipment.carrierTrackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-brand-blue hover:bg-brand-blue-tint transition-colors"
            >
              <ExternalLink className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>Track on {shipment.carrier?.name ?? "carrier"} site</span>
            </a>
          )}

          <Button
            variant="outline"
            size="sm"
            className="h-11"
            iconLeft={<Copy strokeWidth={2} />}
            onClick={() => duplicateShipment(shipment)}
          >
            Duplicate
          </Button>
        </div>
      </header>

      {/* NEXT STEP CARD */}
      <NextStepCard
        shipmentId={shipment.id}
        shipmentStatus={shipment.shipmentStatus}
        trackingNumber={shipment.customTrackingNumber}
        invoiceId={rawData?.invoice?.id ?? rawData?.invoice?.invoiceId}
        hasLabel={Boolean(shipment.labelUrl)}
        scheduledPickupDate={shipment.scheduledPickupDate}
        pickupReadyTime={shipment.pickupReadyTime}
        pickupCloseTime={shipment.pickupCloseTime}
        pickupConfirmationCode={shipment.pickupConfirmationCode}
        pickupLocationCode={shipment.pickupLocationCode}
        isMissedPickup={
          shipment.pickupStatus === "MISSED" ||
          shipment.supportAction === "CONTACT_SUPPORT_FOR_RESCHEDULE"
        }
        isVerifyingCollectionFee={isVerifyingCollectionFee}
        onOpenInvoice={() => setIsInvoiceDrawerOpen(true)}
        onDuplicate={() => duplicateShipment(shipment)}
      />

      {/* Two-column body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Tracking */}
          {trackingResponse && (
            <section
              aria-labelledby="tracking-h"
              className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-5"
            >
              <h2
                id="tracking-h"
                className="font-sans text-lg font-bold text-gray-900"
              >
                Tracking
              </h2>
              <TrackingOverview trackingResponse={trackingResponse} />
              <TrackingTimelineView
                trackingResponse={trackingResponse}
                showFull
              />
            </section>
          )}

          {/* Shipment details */}
          <section
            aria-labelledby="details-h"
            className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-4"
          >
            <h2
              id="details-h"
              className="font-sans text-lg font-bold text-gray-900 flex items-center gap-2.5"
            >
              <Package
                className="w-[22px] h-[22px] text-brand-blue"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Shipment details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col gap-1 p-4 rounded-2xl bg-gray-50">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  From
                </span>
                <strong className="font-bold text-gray-900">
                  {shipment.pickupAddress?.city || "Sender"}
                </strong>
                <span className="text-gray-600">
                  {[
                    shipment.pickupAddress?.streetLines?.join(", "),
                    shipment.pickupAddress?.postalCode,
                    shipment.pickupAddress?.city,
                    shipment.pickupAddress?.countryCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>

              <div className="flex flex-col gap-1 p-4 rounded-2xl bg-gray-50">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  To
                </span>
                <strong className="font-bold text-gray-900">
                  {shipment.dropoffAddress?.city || "Recipient"}
                </strong>
                <span className="text-gray-600">
                  {[
                    shipment.dropoffAddress?.streetLines?.join(", "),
                    shipment.dropoffAddress?.postalCode,
                    shipment.dropoffAddress?.city,
                    shipment.dropoffAddress?.countryCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            </div>

            {shipment.packages && shipment.packages.length > 0 ? (
              <div className="flex flex-col gap-2">
                {shipment.packages.map((pkg, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-gray-50 text-sm font-medium text-gray-700"
                  >
                    <span>
                      Package {idx + 1}
                      {pkg.dimensions
                        ? ` · ${pkg.dimensions.length}×${pkg.dimensions.width}×${pkg.dimensions.height} ${pkg.dimensions.units || "cm"}`
                        : ""}
                    </span>
                    <strong className="font-bold text-gray-900">
                      {typeof pkg.weight === "object" && pkg.weight !== null
                        ? `${pkg.weight.value} ${pkg.weight.units || "kg"}`
                        : `${pkg.weight ?? "—"} ${shipment.weight?.units || "kg"}`}
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-gray-50 text-sm font-medium text-gray-700">
                <span>
                  Package 1
                  {shipment.dimensions
                    ? ` · ${shipment.dimensions.length}×${shipment.dimensions.width}×${shipment.dimensions.height} ${shipment.dimensions.units || "cm"}`
                    : ""}
                </span>
                <strong className="font-bold text-gray-900">
                  {weightLabel || "—"}
                </strong>
              </div>
            )}
          </section>
        </div>

        {/* Right rail */}
        <aside className="flex flex-col gap-4">
          {/* Documents */}
          {(shipment.labelUrl || rawData?.invoice) && (
            <section
              aria-labelledby="docs-h"
              className="bg-white border border-gray-200 rounded-3xl p-5 flex flex-col gap-2.5"
            >
              <h2
                id="docs-h"
                className="font-sans text-base font-bold text-gray-900"
              >
                Documents
              </h2>

              {shipment.labelUrl &&
                (isServerLabelPath(shipment.labelUrl) ? (
                  <button
                    id="label"
                    type="button"
                    onClick={handleDownloadLabel}
                    disabled={isDownloadingLabel}
                    className="flex items-center justify-between min-h-[44px] px-3.5 rounded-xl bg-gray-50 hover:bg-brand-blue-tint text-sm font-semibold text-foreground transition-colors cursor-pointer text-left disabled:opacity-60"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Download
                        className="w-4 h-4 text-brand-blue shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="truncate">{trackingNumber}.pdf</span>
                    </span>
                    <span className="text-brand-blue shrink-0 ml-2">
                      {isDownloadingLabel ? "Downloading…" : "Download"}
                    </span>
                  </button>
                ) : (
                  <a
                    id="label"
                    {...getLabelLinkProps(
                      shipment.labelUrl,
                      shipment.customTrackingNumber,
                    )}
                    className="flex items-center justify-between min-h-[44px] px-3.5 rounded-xl bg-gray-50 hover:bg-brand-blue-tint text-sm font-semibold text-foreground transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Download
                        className="w-4 h-4 text-brand-blue shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="truncate">{trackingNumber}.pdf</span>
                    </span>
                    <span className="text-brand-blue shrink-0 ml-2">Download</span>
                  </a>
                ))}

              {rawData?.invoice && (
                <button
                  type="button"
                  onClick={() => setIsInvoiceDrawerOpen(true)}
                  className="flex items-center justify-between min-h-[44px] px-3.5 rounded-xl bg-gray-50 hover:bg-brand-blue-tint text-sm font-semibold text-foreground transition-colors cursor-pointer text-left"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <ReceiptText
                      className="w-4 h-4 text-brand-blue shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      Invoice {rawData.invoice.invoiceNumber}
                    </span>
                  </span>
                  <span className="text-brand-blue shrink-0 ml-2">
                    {formatMoney(
                      rawData.invoice.totalGrossAmount,
                      rawData.invoice.currency || shipment.currency || "PLN",
                    )}
                  </span>
                </button>
              )}
              {(shipment as { discountCode?: string | null; discountAmount?: number; originalTotal?: number | null }).discountCode &&
                ((shipment as { discountAmount?: number }).discountAmount ?? 0) > 0 && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-emerald-800">
                      <span>
                        Discount applied (
                        {(shipment as { discountCode?: string }).discountCode})
                      </span>
                      <span className="font-mono">
                        -
                        {formatMoney(
                          (shipment as { discountAmount?: number }).discountAmount ?? 0,
                          shipment.currency || "PLN",
                        )}
                      </span>
                    </div>
                    {(shipment as { originalTotal?: number | null }).originalTotal != null && (
                      <div className="flex items-center justify-between text-emerald-700">
                        <span>Original price</span>
                        <span className="font-mono line-through">
                          {formatMoney(
                            (shipment as { originalTotal?: number | null }).originalTotal ?? 0,
                            shipment.currency || "PLN",
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                )}
            </section>
          )}

          {/* Shipment help */}
          <section
            id="support-center"
            aria-labelledby="help-h"
            className="bg-white border border-gray-200 rounded-3xl p-5 flex flex-col gap-2.5"
          >
            <h2
              id="help-h"
              className="font-sans text-base font-bold text-gray-900"
            >
              Shipment help
            </h2>
            <p className="text-[13px] leading-[18px] text-gray-600">
              Messages open with this tracking number filled in.
            </p>
            <SupportButtons
              trackingNumber={shipment.customTrackingNumber}
              channels={["whatsapp", "email", "call"]}
              variant="grid"
            />
          </section>

          {/* Cancellation */}
          <ShipmentCancellation
            shipmentId={shipment.id}
            shipmentStatus={shipment.shipmentStatus}
            cancellation={rawData?.cancellation}
          />
        </aside>
      </div>

      {/* Invoice Drawer */}
      {rawData?.invoice && (
        <InvoiceDrawer
          isOpen={isInvoiceDrawerOpen}
          onClose={() => setIsInvoiceDrawerOpen(false)}
          invoice={deepTransformData(rawData.invoice)}
          shipmentId={shipment.id}
          onUpdateShipment={() => {
            setIsInvoiceDrawerOpen(false);
            setIsUpdateModalOpen(true);
          }}
          recipientName={user?.name}
          recipientAddress={user?.address}
          itemQuantity={rawData?.customs?.customsItem?.length || 1}
          serviceDescription={
            rawData?.serviceName
              ? `MLS Logistics from ${rawData.pickupAddress?.city || "pickup"} to ${rawData.dropoffAddress?.city || "destination"}`
              : "MLS Logistics"
          }
        />
      )}

      {/* Update Shipment Modal */}
      {rawData?.invoice && (
        <UpdateShipmentModal
          isOpen={isUpdateModalOpen}
          onClose={() => setIsUpdateModalOpen(false)}
          shipment={rawData}
          shipmentId={shipment.id}
          invoiceId={rawData.invoice.id ?? rawData.invoice.invoiceId}
          onUpdateSuccess={handleUpdateSuccess}
        />
      )}
    </div>
  );
}
