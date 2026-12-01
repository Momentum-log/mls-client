"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CreditCard,
  Package,
  Search,
} from "lucide-react";
import {
  trackShipment,
  getShipmentHistory,
  getShipment,
} from "@/api/shipments";
import { deepTransformData } from "@/utils/data-transform";
import { useToast } from "@/hooks/use-toast";
import { useContinueToPay } from "@/hooks/shipments/use-continue-payment";
import { Shipment, TrackingResponse } from "@/types/shipping";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { fieldClasses } from "@/components/ui/input";
import { SUPPORT_PHONE_DISPLAY } from "@/components/ui/support-buttons";
import RecentShipments from "@/components/tracking/RecentShipments";
import {
  getProgress,
  getStatusLabel,
  isFailed,
  isUnpaid,
} from "@/utils/shipment-status";
import { extractApiError } from "@/utils/error-handler";
import { cn } from "@/utils/cn";

const STAGES = [
  { label: "Booked", threshold: 10 },
  { label: "Picked up", threshold: 40 },
  { label: "In transit", threshold: 70 },
  { label: "Delivered", threshold: 100 },
] as const;

/**
 * Signed-in Track page matching Track.dc.html:
 * Works for any MLS tracking number, separates Momentum status from carrier wording,
 * and shows unpaid / not-found states cleanly.
 */
export default function TrackShipmentPage() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const { addToast } = useToast();
  const { continueToPay, isLoading: isPaymentLoading } = useContinueToPay();

  const [trackingId, setTrackingId] = useState(initialCode);
  const [isResolving, setIsResolving] = useState(false);
  const [trackingResponse, setTrackingResponse] =
    useState<TrackingResponse | null>(null);
  const [recentShipments, setRecentShipments] = useState<Shipment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const autoTrackedRef = useRef(false);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const history = await getShipmentHistory();
        const cleanedHistory = deepTransformData(history);
        setRecentShipments(cleanedHistory.slice(0, 5));
      } catch (err) {
        console.error("Failed to fetch shipment history:", err);
      } finally {
        setIsHistoryLoading(false);
      }
    }
    fetchHistory();
  }, []);

  const handleTrack = useCallback(
    async (idToTrack?: string) => {
      const id = (idToTrack ?? trackingId).trim();
      if (!id) {
        addToast({
          message: "Please enter a tracking number",
          type: "error",
        });
        return;
      }

      setIsLoading(true);
      setError(null);
      setTrackingResponse(null);

      try {
        const data = await trackShipment(id.toUpperCase());
        const cleanedResponse = deepTransformData(data);

        if (
          isFailed(cleanedResponse.shipmentStatus) ||
          isFailed(cleanedResponse.shipment?.shipmentStatus ?? "")
        ) {
          setError(
            "Tracking information could not be found because the shipment failed. Please contact support.",
          );
          setTrackingResponse(null);
          setIsLoading(false);
          return;
        }

        setTrackingResponse(cleanedResponse);
        if (idToTrack) setTrackingId(idToTrack);
      } catch (err) {
        console.error("Tracking error:", err);
        setError(
          extractApiError(err).message || "Shipment not found or access denied.",
        );
        addToast({
          message: "Could not find shipment details.",
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [trackingId, addToast],
  );

  useEffect(() => {
    if (initialCode && !autoTrackedRef.current) {
      autoTrackedRef.current = true;
      handleTrack(initialCode);
    }
  }, [initialCode, handleTrack]);

  const isCreatedStatus =
    isUnpaid(trackingResponse?.shipmentStatus ?? "") ||
    isUnpaid(trackingResponse?.shipment?.shipmentStatus ?? "");

  const progress = trackingResponse
    ? getProgress(
        trackingResponse.shipment?.shipmentStatus ||
          trackingResponse.shipmentStatus ||
          "",
      )
    : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-col gap-1.5">
        <h1 className="font-sans text-2xl md:text-[30px] font-bold leading-9 tracking-tight text-gray-900">
          Track a shipment
        </h1>
        <p className="text-[15px] leading-[22px] text-gray-600">
          Works for any MLS number, including parcels someone else sent you.
          Your own shipments also live in{" "}
          <Link
            href="/app/shipments"
            className="font-bold text-brand-blue hover:text-brand-blue-dark"
          >
            My shipments
          </Link>
          .
        </p>
      </header>

      {/* Search form */}
      <form
        role="search"
        aria-label="Track by number"
        onSubmit={(e) => {
          e.preventDefault();
          handleTrack();
        }}
        className={cn(
          fieldClasses,
          "h-auto p-1.5 rounded-2xl max-w-[720px] items-center gap-2",
        )}
      >
        <label htmlFor="track-number-input" className="sr-only">
          Tracking number
        </label>
        <input
          id="track-number-input"
          type="search"
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          placeholder="Enter MLS tracking number"
          className="flex-1 min-w-0 h-11 px-3.5 bg-transparent border-0 outline-none font-mono text-base font-semibold text-foreground placeholder:font-sans placeholder:font-normal placeholder:text-gray-400"
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isLoading}
          iconLeft={<Search strokeWidth={2} />}
          className="h-11 px-5 shrink-0"
        >
          Track
        </Button>
      </form>

      {/* Content */}
      <div className="min-h-[360px]">
        {isLoading ? (
          <div className="space-y-5 animate-pulse">
            <div className="h-44 bg-gray-200/70 rounded-3xl" />
            <div className="h-64 bg-gray-200/70 rounded-3xl" />
          </div>
        ) : error ? (
          <div className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-2 max-w-2xl">
            <strong className="text-base font-bold text-gray-900">
              Shipment not found or access denied
            </strong>
            <p className="text-sm text-gray-600">{error}</p>
            <p className="text-sm text-gray-600">
              Check it starts with MLS- and has no spaces. Still stuck? WhatsApp{" "}
              <a
                href="https://wa.me/48579306288"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-brand-blue hover:text-brand-blue-dark"
              >
                {SUPPORT_PHONE_DISPLAY}
              </a>
              .
            </p>
          </div>
        ) : isCreatedStatus && trackingResponse ? (
          <div className="bg-white border border-brand-yellow rounded-3xl p-6 flex flex-col gap-4 max-w-2xl">
            <div>
              <StatusBadge status="CREATED" small />
            </div>
            <p className="text-sm text-gray-700">
              <strong className="text-gray-900">Unpaid:</strong> awaiting
              payment. Pay to confirm the booking before the invoice expires.
            </p>
            <div>
              <Button
                variant="primary"
                size="md"
                iconLeft={<CreditCard strokeWidth={2} />}
                onClick={async () => {
                  let id =
                    trackingResponse.shipment?.id ||
                    trackingResponse.shipment?.customTrackingNumber ||
                    trackingResponse.trackingNumber;

                  if (!trackingResponse.shipment?.id && trackingId) {
                    try {
                      setIsResolving(true);
                      const fullShipment = await getShipment(trackingId);
                      if (fullShipment?.id) {
                        id = fullShipment.id;
                      }
                    } catch (err) {
                      console.error("Failed to resolve shipment ID:", err);
                      addToast({
                        message:
                          "Could not resolve shipment details for payment. Please contact support.",
                        type: "error",
                      });
                    } finally {
                      setIsResolving(false);
                    }
                  }

                  if (id) continueToPay(id);
                }}
                isLoading={isPaymentLoading || isResolving}
                disabled={isLoading || isPaymentLoading || isResolving}
              >
                Continue to payment
              </Button>
            </div>
          </div>
        ) : trackingResponse ? (
          <section
            aria-labelledby="track-overview-h"
            className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-5"
          >
            {/* Overview header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[13px] font-medium text-gray-500">
                  {trackingResponse.trackingNumber}
                  {trackingResponse.shipment?.carrierTrackingNumber &&
                  trackingResponse.shipment.carrierTrackingNumber !==
                    trackingResponse.trackingNumber
                    ? ` · Carrier: ${trackingResponse.shipment.carrierTrackingNumber}`
                    : ""}
                  {trackingResponse.shipment ? " · your shipment" : ""}
                </span>
                <h2
                  id="track-overview-h"
                  className="font-sans text-2xl font-bold leading-8 tracking-tight text-gray-900"
                >
                  {trackingResponse.shipment?.dropoffAddress?.city
                    ? `${getStatusLabel(trackingResponse.shipmentStatus)} — ${trackingResponse.shipment.dropoffAddress.city}`
                    : getStatusLabel(trackingResponse.shipmentStatus)}
                </h2>
                {trackingResponse.carrierStatus &&
                  trackingResponse.carrierStatus !== "TRACKING_NOT_AVAILABLE" && (
                    <span className="self-start mt-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700">
                      Carrier wording: &ldquo;{trackingResponse.carrierStatus}&rdquo;
                    </span>
                  )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={trackingResponse.shipmentStatus} />
                {trackingResponse.shipment?.carrierTrackingUrl && (
                  <a
                    href={trackingResponse.shipment.carrierTrackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-bold text-brand-blue hover:text-brand-blue-dark"
                  >
                    <span>Track on carrier site</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </a>
                )}
                {trackingResponse.shipment?.id && (
                  <Link
                    href={`/app/shipments/${trackingResponse.shipment.customTrackingNumber || trackingResponse.shipment.id}`}
                    className="inline-flex items-center gap-1 text-sm font-bold text-brand-blue hover:text-brand-blue-dark"
                  >
                    <span>Open shipment</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {/* 4-stage progress bar */}
            <div className="flex flex-col gap-2">
              <div
                aria-hidden="true"
                className="grid grid-cols-4 gap-1.5"
              >
                {STAGES.map((stage) => (
                  <span
                    key={stage.label}
                    className={cn(
                      "h-1.5 rounded-full",
                      progress >= stage.threshold
                        ? "bg-brand-blue"
                        : "bg-gray-200",
                    )}
                  />
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-xs sm:text-[13px] font-semibold text-gray-600">
                {STAGES.map((stage) => (
                  <span
                    key={stage.label}
                    className={cn(
                      progress >= stage.threshold && "text-brand-blue",
                    )}
                  >
                    {stage.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Timeline + Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-5 border-t border-gray-100">
              <ol className="lg:col-span-2 flex flex-col">
                {trackingResponse.timeline && trackingResponse.timeline.length > 0 ? (
                  trackingResponse.timeline.map((event, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === trackingResponse.timeline.length - 1;
                    return (
                      <li key={idx} className="flex gap-3.5">
                        <div className="flex flex-col items-center">
                          <span
                            className={cn(
                              "w-3.5 h-3.5 rounded-full mt-1 shrink-0",
                              isFirst
                                ? "bg-brand-blue ring-4 ring-info-bg"
                                : "bg-field-ring",
                            )}
                          />
                          {!isLast && (
                            <span className="flex-1 w-0.5 bg-gray-200 my-1" />
                          )}
                        </div>
                        <div className={cn("flex flex-col gap-1", !isLast && "pb-5")}>
                          <strong className="text-[15px] font-bold text-gray-900">
                            {event.description || event.status || "Update"}
                          </strong>
                          <span className="text-[13px] font-medium text-gray-500">
                            {[
                              event.date
                                ? new Date(event.date).toLocaleString(
                                    "en-GB",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    },
                                  )
                                : null,
                              event.location,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </div>
                      </li>
                    );
                  })
                ) : (
                  <li className="text-sm text-gray-600">
                    No carrier scan events yet. Updates appear here as soon as
                    the parcel is scanned.
                  </li>
                )}
              </ol>

              {trackingResponse.shipment && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 content-start text-sm">
                  <dt className="text-gray-500">From</dt>
                  <dd className="font-semibold text-gray-900 text-right">
                    {[
                      trackingResponse.shipment.pickupAddress?.city,
                      trackingResponse.shipment.pickupAddress?.countryCode,
                    ]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </dd>
                  <dt className="text-gray-500">To</dt>
                  <dd className="font-semibold text-gray-900 text-right">
                    {[
                      trackingResponse.shipment.dropoffAddress?.city,
                      trackingResponse.shipment.dropoffAddress?.countryCode,
                    ]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </dd>
                  <dt className="text-gray-500">Service</dt>
                  <dd className="font-semibold text-gray-900 text-right">
                    {trackingResponse.shipment.serviceName || "MLS Standard"}
                  </dd>
                </dl>
              )}
            </div>
          </section>
        ) : (
          <div className="flex flex-col gap-8">
            <div className="text-center py-14 px-6 bg-white rounded-3xl border border-dashed border-gray-300 flex flex-col items-center gap-3">
              <span className="w-14 h-14 rounded-2xl bg-brand-blue-tint text-brand-blue inline-flex items-center justify-center">
                <Package className="w-7 h-7" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h2 className="font-sans text-xl font-bold text-gray-900">
                Enter an MLS tracking number above
              </h2>
              <p className="text-sm text-gray-600 max-w-sm">
                See Momentum&apos;s status, carrier scans, and delivery progress
                in real time.
              </p>
            </div>

            {!isHistoryLoading && (
              <RecentShipments
                shipments={recentShipments}
                onTrack={handleTrack}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
