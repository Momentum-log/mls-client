"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { InvoicesSidebar } from "@/components/invoice/InvoicesSidebar";
import { InvoiceReceiptView } from "@/components/invoice/InvoiceReceiptView";
import { UpdateShipmentModal } from "@/components/invoice/UpdateShipmentModal";
import { Button } from "@/components/ui/button";
import { useGetInvoice } from "@/hooks/invoices/use-invoices-api";
import { useAuthStore } from "@/store/auth-store";

/**
 * Invoice Detail Page matching Invoices.dc.html:
 * Two-pane layout on desktop (InvoicesSidebar + full InvoiceReceiptView),
 * expired banner with Update shipment CTA, and two-way link to the shipment.
 */
export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const invoiceId = params?.id as string;

  const {
    data: invoiceResponse,
    isPending: isGettingInvoice,
    error: gettingInvoiceError,
    isError: isGetInvoiceError,
  } = useGetInvoice(invoiceId);

  const rawDetails = invoiceResponse?.data?.details;
  const rawInvoice = invoiceResponse?.data?.invoice;
  const invoice = (
    rawDetails && rawInvoice
      ? { ...rawDetails, ...rawInvoice }
      : rawInvoice ?? rawDetails
  ) as typeof rawDetails;
  const shipment = invoiceResponse?.data?.shipment;

  const pickupLabel = shipment
    ? [shipment.pickupAddress?.streetLines?.[0], shipment.pickupAddress?.city]
        .filter(Boolean)
        .join(", ")
    : "";
  const dropoffLabel = shipment
    ? [shipment.dropoffAddress?.streetLines?.[0], shipment.dropoffAddress?.city]
        .filter(Boolean)
        .join(", ")
    : "";
  const serviceDescription = shipment
    ? `MLS Logistics from ${pickupLabel || "pickup"} to ${dropoffLabel || "destination"}`
    : "Logistics";
  const itemQuantity = shipment?.customs?.categoryOfItem?.length || 1;

  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const isInvoiceExpired =
    invoiceResponse?.data?.details?.isExpired ?? invoice?.isExpired ?? false;

  const handleUpdateSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["get-invoice", invoiceId] });
    queryClient.invalidateQueries({ queryKey: ["get-invoices"] });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Link
            href="/app/invoices"
            className="lg:hidden self-start inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-brand-blue-dark mb-1"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>All invoices</span>
          </Link>
          <h1 className="font-sans text-2xl md:text-[30px] font-bold leading-9 tracking-tight text-gray-900">
            Invoices
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(360px,430px)_1fr] gap-5 items-start">
        {/* Left pane (desktop): scrolls normally with the page */}
        <div className="hidden lg:block">
          <InvoicesSidebar selectedInvoiceId={invoiceId} />
        </div>

        {/* Right pane: detail stays pinned at top while scrolling the list */}
        <div className="flex flex-col gap-4 min-w-0 lg:sticky lg:top-6">
          {isGettingInvoice ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-20 bg-gray-200/70 rounded-3xl" />
              <div className="h-96 bg-gray-200/70 rounded-3xl" />
            </div>
          ) : isGetInvoiceError || gettingInvoiceError ? (
            <div className="bg-danger-bg border border-danger-tint rounded-3xl p-8 text-center flex flex-col items-center gap-3">
              <span className="w-12 h-12 rounded-[14px] bg-danger-tint text-danger-fg inline-flex items-center justify-center">
                <AlertCircle className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
              </span>
              <h2 className="font-sans text-xl font-bold text-danger-fg">
                Invoice not found
              </h2>
              <p className="text-sm text-danger-fg/90">
                {gettingInvoiceError?.message ||
                  "We could not find the invoice you requested."}
              </p>
              <Button
                onClick={() => router.push("/app/invoices")}
                variant="primary"
                size="sm"
              >
                Back to invoices
              </Button>
            </div>
          ) : (
            <>
              {/* Compact top actions: only Update shipment (when expired) + Open shipment */}
              {shipment && (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {isInvoiceExpired && (
                    <Button
                      onClick={() => setShowUpdateModal(true)}
                      variant="outline"
                      size="sm"
                      iconLeft={<RotateCcw strokeWidth={2} />}
                    >
                      Update shipment
                    </Button>
                  )}
                  <Link
                    href={`/app/shipments/${shipment.customTrackingNumber || shipment.id}`}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-brand-blue text-xs font-bold text-white hover:bg-brand-blue-dark transition-colors"
                  >
                    <span>Open shipment</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  </Link>
                </div>
              )}

              {/* Receipt View */}
              <InvoiceReceiptView
                invoice={invoice}
                shipmentId={shipment?.id}
                trackingNumber={shipment?.customTrackingNumber}
                recipientName={user?.name}
                recipientAddress={user?.address ?? null}
                itemQuantity={itemQuantity}
                serviceDescription={serviceDescription}
                onUpdateShipment={() => setShowUpdateModal(true)}
                hideTopBanner
              />

              {/* Update Shipment Modal */}
              {shipment && (
                <UpdateShipmentModal
                  isOpen={showUpdateModal}
                  onClose={() => setShowUpdateModal(false)}
                  shipment={shipment}
                  shipmentId={shipment.id}
                  invoiceId={invoiceId}
                  onUpdateSuccess={handleUpdateSuccess}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
