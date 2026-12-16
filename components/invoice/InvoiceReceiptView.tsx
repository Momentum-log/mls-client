/**
 * Invoice Receipt View Component
 *
 * Premium, receipt-style invoice display layout that shows:
 * - Invoice header (number, status, date)
 * - Seller/buyer information
 * - Line items table
 * - Tax breakdown and totals
 * - Action buttons (Pay, Download, Email)
 *
 * Shared across the dedicated invoice page and the side drawer.
 *
 * @module components/invoice/InvoiceReceiptView
 */

"use client";

import React, { useState } from "react";
import {
  Invoice,
  InvoiceLineItem,
  InvoicePaymentLink,
  InvoiceDetailsApiResponse,
} from "@/types/invoice";
import { InvoiceStatusBadge } from "@/components/invoice/InvoiceStatusBadge";
import { ExpirationCountdown } from "@/components/invoice/ExpirationCountdown";
import {
  formatInvoiceDate,
  formatTaxRate,
  buildAddressString,
  canUpdateInvoice,
  canPayInvoice,
  isInvoicePaid,
} from "@/utils/invoice-helpers";
import { formatCurrency, toSupportedCurrency } from "@/utils/currency-formatter";
import { toDisplayCarrierName } from "@/utils/carrier-branding";
import { useToast } from "@/hooks/use-toast";
import { UserAddress } from "@/types/auth";
import Button from "@/components/ui/button";
import CopyButton from "@/components/ui/copy-button";
import { FiCreditCard, FiRefreshCw, FiCheckCircle } from "react-icons/fi";

/**
 * Props for InvoiceReceiptView component
 */
interface InvoiceReceiptViewProps {
  /** Full invoice data - can be either Invoice or InvoiceDetailsApiResponse */
  invoice: Invoice | InvoiceDetailsApiResponse | null | undefined;
  /** Related shipment ID */
  shipmentId?: string;
  /** Related shipment tracking number (displayed with a Copy button in the header) */
  trackingNumber?: string | null;
  /** Whether to render in a condensed layout (for drawer) */
  condensed?: boolean;
  /** Callback when "Update Shipment" is clicked */
  onUpdateShipment?: () => void;
  /** Callback when "Pay Now" is clicked (overrides default behavior) */
  onPayNow?: () => void;
  /** Optional CSS classes */
  className?: string;
  /** Optional recipient name from user profile (for invoice population) */
  recipientName?: string;
  /** Optional recipient address from user profile (for invoice population) */
  recipientAddress?: UserAddress | null;
  /** Optional item quantity from shipment (for invoice population) */
  itemQuantity?: number;
  /** Optional service description (auto-generated from shipment data) */
  serviceDescription?: string;
  /** Hides duplicate expired banners when the parent page already displays them. */
  hideTopBanner?: boolean;
}

/**
 * InvoiceReceiptView Component
 *
 * Receipt-style invoice layout for displaying full invoice details.
 * Used by both the dedicated invoice page and the invoice drawer.
 *
 * @example
 * ```tsx
 * <InvoiceReceiptView
 *   invoice={invoiceData}
 *   pdfGenerationStatus="PENDING"
 *   shipmentId="abc-123"
 *   onUpdateShipment={() => setShowUpdateModal(true)}
 * />
 * ```
 */
export const InvoiceReceiptView: React.FC<InvoiceReceiptViewProps> = ({
  invoice,
  trackingNumber,
  condensed = false,
  onUpdateShipment,
  onPayNow,
  className = "",
  recipientName,
  recipientAddress,
  itemQuantity,
  serviceDescription,
  hideTopBanner = false,
}) => {
  // Read once per mount: rendering must not depend on the clock.
  const [now] = useState(() => Date.now());
  const { addToast } = useToast();

  // Guard against missing invoice data
  if (!invoice) {
    return (
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
        <p className="text-gray-500">Invoice data is not available.</p>
      </div>
    );
  }

  const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

  const rawInvoice: Record<string, unknown> = isRecord(invoice) ? invoice : {};

  const getString = (key: string, fallback = ""): string => {
    const value = rawInvoice[key];
    return typeof value === "string" ? value : fallback;
  };

  const getNumberish = (value: unknown, fallback = 0): number => {
    if (typeof value === "number") {
      return value;
    }

    if (typeof value === "string") {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : fallback;
    }

    return fallback;
  };

  const rawBreakdown = isRecord(rawInvoice.breakdown)
    ? rawInvoice.breakdown
    : null;

  const invoiceId = getString("invoiceId") || getString("id");
  const invoiceNumber = getString("invoiceNumber");
  const status = getString("status");
  const createdAt = getString("createdAt") || getString("date");
  const updatedAt = getString("updatedAt");
  const paidAt = getString("paidAt") || null;
  // W2b: "STAFF" when Momentum staff recorded the payment (bank transfer, cash...).
  const paidByStaff = getString("paidBy") === "STAFF";

  const rawSeller =
    rawInvoice.seller && typeof rawInvoice.seller === "object"
      ? (rawInvoice.seller as Record<string, unknown>)
      : null;
  const rawBuyer =
    rawInvoice.buyer && typeof rawInvoice.buyer === "object"
      ? (rawInvoice.buyer as Record<string, unknown>)
      : null;
  const rawTax =
    rawInvoice.tax && typeof rawInvoice.tax === "object"
      ? (rawInvoice.tax as Record<string, unknown>)
      : null;

  const sellerCompanyName =
    (typeof rawSeller?.name === "string" && rawSeller.name) ||
    getString("sellerCompanyName", "Momentum Logistics Services Sp. z o.o.");
  const sellerStreet =
    (typeof rawSeller?.street === "string" && rawSeller.street) ||
    getString("sellerStreet");
  const sellerBuildingNumber =
    (typeof rawSeller?.buildingNumber === "string" && rawSeller.buildingNumber) ||
    getString("sellerBuildingNumber");
  const sellerApartmentNumber =
    (typeof rawSeller?.apartmentNumber === "string" && rawSeller.apartmentNumber) ||
    getString("sellerApartmentNumber");
  const sellerCity =
    (typeof rawSeller?.city === "string" && rawSeller.city) ||
    getString("sellerCity");
  const sellerPostalCode =
    (typeof rawSeller?.postalCode === "string" && rawSeller.postalCode) ||
    getString("sellerPostalCode");
  const sellerNIP =
    (typeof rawSeller?.nip === "string" && rawSeller.nip) ||
    getString("sellerNIP") ||
    getString("sellerNip");

  const currency = getString("currency", "PLN");
  const normalizedCurrency = toSupportedCurrency(currency);

  const buyerName =
    recipientName ||
    (typeof rawBuyer?.name === "string" && rawBuyer.name) ||
    getString("buyerName") ||
    getString("customerName") ||
    "Customer";
  const buyerStreet =
    recipientAddress?.street ||
    (typeof rawBuyer?.street === "string" && rawBuyer.street) ||
    getString("buyerStreet");
  const buyerCity =
    recipientAddress?.city ||
    (typeof rawBuyer?.city === "string" && rawBuyer.city) ||
    getString("buyerCity");
  const buyerPostalCode =
    recipientAddress?.postalCode ||
    recipientAddress?.zip ||
    (typeof rawBuyer?.postalCode === "string" && rawBuyer.postalCode) ||
    getString("buyerPostalCode");
  const buyerCountry =
    recipientAddress?.country ||
    (typeof rawBuyer?.countryCode === "string" && rawBuyer.countryCode) ||
    getString("buyerCountryCode");

  const buyerAddress = [buyerStreet, buyerCity, buyerPostalCode, buyerCountry]
    .filter(Boolean)
    .join(", ");

  const totalNetAmount =
    getNumberish(rawInvoice.totalNet) ||
    getNumberish(rawInvoice.totalNetAmount) ||
    getNumberish(rawInvoice.basePrice) ||
    getNumberish(rawBreakdown?.basePrice) ||
    getNumberish(rawBreakdown?.base);

  const totalVATAmount =
    getNumberish(rawInvoice.totalVat) ||
    getNumberish(rawInvoice.totalVATAmount) ||
    getNumberish(rawInvoice.taxAmount) ||
    getNumberish(rawBreakdown?.taxAmount) ||
    getNumberish(rawBreakdown?.tax);

  const totalGrossAmount =
    getNumberish(rawInvoice.totalGross) ||
    getNumberish(rawInvoice.totalGrossAmount) ||
    getNumberish(rawInvoice.totalAmount) ||
    getNumberish(rawBreakdown?.totalAmount) ||
    getNumberish(rawBreakdown?.total) ||
    totalNetAmount + totalVATAmount;

  const discountCode = getString("discountCode") || null;
  const discountAmount = getNumberish(rawInvoice.discountAmount);
  const originalTotal = getNumberish(rawInvoice.originalTotal);
  const vatRemark =
    (typeof rawTax?.noteEn === "string" && rawTax.noteEn) ||
    (typeof rawTax?.notePl === "string" && rawTax.notePl) ||
    null;
  const buyerNip =
    (typeof rawBuyer?.nip === "string" && rawBuyer.nip) ||
    getString("buyerNip") ||
    getString("buyerNIP") ||
    getString("vatId") ||
    "";
  const lineItems = Array.isArray(rawInvoice.lineItems)
    ? (rawInvoice.lineItems as InvoiceLineItem[])
    : [];
  const fallbackTaxRate =
    typeof rawTax?.rate === "number"
      ? rawTax.rate
      : totalVATAmount > 0
        ? 23
        : 0;
  const fallbackTaxCode =
    typeof rawTax?.vatCode === "string" ? rawTax.vatCode : undefined;
  const displayLineItems =
    lineItems.length > 0
      ? lineItems
      : [
          {
            lineItemId: invoiceId || "fallback-line-item",
            invoiceId,
            lineNumber: 1,
            serviceName: "Logistics",
            unitOfMeasure: "shipment",
            quantity: Math.max(1, itemQuantity || 1),
            unitNetPrice: totalNetAmount / Math.max(1, itemQuantity || 1),
            netValue: totalNetAmount,
            taxRate: fallbackTaxRate,
            taxCode: fallbackTaxCode,
            vatAmount: totalVATAmount,
            grossValue: totalGrossAmount,
            gtuCode: "GTU_13",
            shipmentOriginCountry: getString("sellerCountryCode", "PL"),
            createdAt: createdAt || new Date().toISOString(),
          },
        ];

  // EUR invoices print the VAT in PLN at the NBP rate of the last working day
  // before the invoice date. Shown only when the server sends all three values.
  const nbpRate = getNumberish(rawInvoice.exchangeRateValue);
  const nbpRateDate = getString("exchangeRateDate");
  const vatInPln = getNumberish(rawInvoice.vatAmountPln);
  const showNbpRate =
    normalizedCurrency === "EUR" && nbpRate > 0 && !!nbpRateDate && vatInPln > 0;
  const taxMeta = (rawInvoice.tax ?? null) as
    | {
        vatCode?: string | null;
        rate?: number;
        vatDisplayLabel?: string;
        departureCountry?: string | null;
        notePl?: string | null;
        noteEn?: string | null;
      }
    | null;
  const firstLineTaxCode = displayLineItems[0]?.taxCode ?? taxMeta?.vatCode ?? null;
  const firstLineTaxRate =
    typeof displayLineItems[0]?.taxRate === "number"
      ? displayLineItems[0].taxRate
      : typeof taxMeta?.rate === "number"
        ? taxMeta.rate
        : (totalVATAmount ?? 0) > 0
          ? 23
          : 0;
  const isReverseCharge =
    firstLineTaxCode === "RC" ||
    displayLineItems.some((item) => item.taxCode === "RC");
  const isOss =
    firstLineTaxCode === "OSS" ||
    displayLineItems.some((item) => item.taxCode === "OSS");
  const vatTotalsLabel =
    taxMeta?.vatDisplayLabel
      ? taxMeta.vatDisplayLabel.startsWith("VAT")
        ? taxMeta.vatDisplayLabel
        : `VAT (${taxMeta.vatDisplayLabel})`
      : isReverseCharge
        ? "VAT (np.)"
        : isOss && (taxMeta?.departureCountry || displayLineItems[0]?.shipmentOriginCountry)
          ? `VAT ${taxMeta?.departureCountry || displayLineItems[0]?.shipmentOriginCountry} ${firstLineTaxRate}% (OSS)`
          : `VAT (${firstLineTaxRate}%)`;

  const paymentLinks = Array.isArray(rawInvoice.paymentLinks)
    ? (rawInvoice.paymentLinks as InvoicePaymentLink[])
    : [];

  const activePaymentLink =
    paymentLinks.find((link) => link.status === "active") || null;
  const paymentLinkUrl =
    getString("paymentLink") || activePaymentLink?.paymentLinkUrl || null;
  const paymentLinkExpiresAt =
    activePaymentLink?.expiresAt || getString("expiresAt") || null;

  const paid = status ? isInvoicePaid(status) : false;
  const showUpdateBtn = status ? canUpdateInvoice(status) : false;
  const showPayBtn = status ? canPayInvoice(status) : false;

  /**
   * Handles the Pay Now action
   */
  const handlePayNow = () => {
    if (onPayNow) {
      onPayNow();
      return;
    }

    if (paymentLinkUrl) {
      window.location.href = paymentLinkUrl;
    } else {
      addToast({
        title: "Payment Unavailable",
        message: "No active payment link found. Try updating your shipment.",
        type: "error",
      });
    }
  };

  /** Whether the payment link is expired */
  const isLinkExpired =
    paymentLinkExpiresAt &&
    new Date(paymentLinkExpiresAt).getTime() < now;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* ── Expiration Countdown Banner ── */}
      {!paid && paymentLinkExpiresAt && !(hideTopBanner && isLinkExpired) && (
        <ExpirationCountdown
          expiresAt={paymentLinkExpiresAt}
          variant="banner"
          onUpdateShipment={showUpdateBtn ? onUpdateShipment : undefined}
        />
      )}

      {/* ── Paid Confirmation Banner ── */}
      {paid && (
        <div className="w-full px-4 py-3 rounded-2xl bg-eco-bg border border-success-bg flex items-center gap-3">
          <div className="p-1.5 bg-success-bg rounded-xl">
            <FiCheckCircle className="w-4 h-4 text-success-fg" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="text-sm font-bold text-success-fg">Payment Received</span>
            <span className="text-success-fg/80 font-medium">
              · Paid on{" "}
              {paidAt
                ? formatInvoiceDate(paidAt, false)
                : formatInvoiceDate(updatedAt, false)}
            </span>
            {paidByStaff && (
              <span className="text-success-fg/80 font-medium">
                · Paid by Momentum staff
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── Receipt Card ── */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
              Invoice
            </p>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="font-mono text-xl font-black text-gray-900 tracking-tight truncate">
                {invoiceNumber}
              </h2>
              {invoiceNumber && (
                <CopyButton
                  text={invoiceNumber}
                  tooltipText="Copy invoice number"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 font-medium">
              <span>Issued {formatInvoiceDate(createdAt, false)}</span>
              {trackingNumber && (
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-gray-700">
                  <span>· {trackingNumber}</span>
                  <CopyButton
                    text={trackingNumber}
                    tooltipText="Copy tracking number"
                  />
                </span>
              )}
            </div>
          </div>
          <InvoiceStatusBadge status={status} />
        </div>

        {/* Seller & Buyer */}
        {!condensed && (
          <div className="px-6 py-5 border-b border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Seller */}
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                From
              </p>
              <p className="font-bold text-gray-900 text-sm mb-2">
                {sellerCompanyName}
              </p>
              <p className="text-sm text-gray-600 leading-relaxed font-medium">
                {buildAddressString(
                  sellerStreet,
                  sellerCity,
                  sellerPostalCode,
                  sellerBuildingNumber,
                  sellerApartmentNumber,
                )}
              </p>
              {sellerNIP && (
                <p className="text-xs text-gray-500 font-medium mt-3">
                  <span className="font-bold text-gray-600">
                    {isReverseCharge ? "VAT / NIP:" : "NIP:"}
                  </span>{" "}
                  {isReverseCharge && !sellerNIP.toUpperCase().startsWith("PL")
                    ? `PL${sellerNIP.replace(/[\s-]+/g, "")}`
                    : sellerNIP}
                </p>
              )}
            </div>

            {/* Buyer */}
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                To
              </p>
              <p className="font-bold text-gray-900 text-sm mb-2">
                {buyerName || "Customer"}
              </p>
              {buyerAddress ? (
                <p className="text-sm text-gray-600 leading-relaxed font-medium">
                  {buyerAddress}
                </p>
              ) : (
                <p className="text-sm text-gray-400 italic">
                  Address not provided
                </p>
              )}
              {buyerNip && (
                <p className="text-xs text-gray-500 font-medium mt-3">
                  <span className="font-bold text-gray-600">
                    {isReverseCharge ? "EU VAT:" : "NIP / VAT:"}
                  </span>{" "}
                  {buyerNip}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="px-6 py-5 border-b border-gray-100">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
            Services
          </p>

          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 pb-3 border-b border-gray-100">
            <div className="col-span-5">Description</div>
            <div className="col-span-1 text-right">Qty</div>
            <div className="col-span-2 text-right">Net Price</div>
            <div className="col-span-1 text-center">VAT</div>
            <div className="col-span-3 text-right">Gross</div>
          </div>

          {/* Line Items */}
          {displayLineItems.map((item, index: number) => (
            <div
              key={item.lineItemId || index}
              className="grid grid-cols-1 md:grid-cols-12 gap-2 py-3.5 border-b border-gray-50 last:border-0"
            >
              {/* Mobile: stacked */}
              <div className="col-span-5">
                <p className="font-bold text-gray-900 text-sm">
                  {toDisplayCarrierName(item.serviceName) || "Momentum Logistics"}
                </p>
                {serviceDescription &&
                  serviceDescription !== item.serviceName && (
                    <p className="text-xs text-gray-500 font-medium mt-0.5">
                      {serviceDescription}
                    </p>
                  )}
                {vatRemark && index === 0 && (
                  <p className="text-xs text-gray-500 italic mt-1">
                    VAT Remark: {vatRemark}
                  </p>
                )}
                <p className="text-[10px] text-gray-400 font-medium md:hidden">
                  {itemQuantity || item.quantity} ×{" "}
                  {formatCurrency(item.unitNetPrice, normalizedCurrency)} • VAT{" "}
                  {item.taxCode === "RC" || item.taxCode === "NP" || item.taxCode === "NP_REVIEW"
                    ? "np."
                    : formatTaxRate(item.taxRate)}
                </p>
              </div>
              <div className="hidden md:block col-span-1 text-right text-sm text-gray-700 font-medium">
                {itemQuantity || item.quantity}
              </div>
              <div className="hidden md:block col-span-2 text-right text-sm text-gray-700 font-mono font-semibold">
                {formatCurrency(item.unitNetPrice, normalizedCurrency)}
              </div>
              <div className="hidden md:block col-span-1 text-center text-xs text-gray-500 font-medium">
                {item.taxCode === "RC" || item.taxCode === "NP" || item.taxCode === "NP_REVIEW"
                  ? "np."
                  : formatTaxRate(item.taxRate || 0)}
              </div>
              <div className="col-span-3 text-right font-bold text-gray-900 text-sm font-mono">
                {formatCurrency(item.grossValue, normalizedCurrency)}
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="px-6 py-5 w-full bg-gray-50/50">
          <div className="w-full space-y-2">
            {discountCode && discountAmount > 0 && (
              <>
                {originalTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 font-semibold">
                      Original Price
                    </span>
                    <span className="text-gray-500 font-mono line-through">
                      {formatCurrency(originalTotal, normalizedCurrency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-700 font-semibold">
                    Discount ({discountCode})
                  </span>
                  <span className="text-emerald-700 font-mono font-semibold">
                    -{formatCurrency(discountAmount, normalizedCurrency)}
                  </span>
                </div>
              </>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-semibold">Net Amount</span>
              <span className="text-gray-800 font-mono font-semibold">
                {formatCurrency(totalNetAmount ?? 0, normalizedCurrency)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-semibold">
                {vatTotalsLabel}
              </span>
              <span className="text-gray-800 font-mono font-semibold">
                {isReverseCharge
                  ? "np."
                  : formatCurrency(totalVATAmount ?? 0, normalizedCurrency)}
              </span>
            </div>
            {showNbpRate && (
              <p className="m-0 text-xs text-gray-500">
                VAT in PLN: {formatCurrency(vatInPln, "PLN")} at the NBP rate{" "}
                {nbpRate.toFixed(4)} of {formatInvoiceDate(nbpRateDate, false)}.
              </p>
            )}
            {isReverseCharge && (
              <p className="m-0 text-xs text-gray-500">
                {taxMeta?.notePl || "Odwrotne obciążenie"} /{" "}
                {taxMeta?.noteEn || "Reverse charge"}
              </p>
            )}
            <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-baseline">
              <span className="text-base font-black text-gray-900">
                Total Due
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-gray-900 font-mono">
                  {formatCurrency(totalGrossAmount ?? 0, normalizedCurrency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Action Buttons ── */}
      {((showPayBtn && !isLinkExpired) ||
        (!paid && paymentLinkExpiresAt && !(hideTopBanner && isLinkExpired))) && (
        <div className="space-y-2">
          {showPayBtn && !isLinkExpired && (
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="primary"
                size="lg"
                className="flex-1 h-12 rounded-2xl text-base font-bold"
                onClick={handlePayNow}
              >
                <FiCreditCard className="mr-2 w-5 h-5" />
                Pay Now
              </Button>
            </div>
          )}

          {/* Inline expiration countdown near Pay (omitted when expired & already shown in top bar) */}
          {!paid && paymentLinkExpiresAt && !(hideTopBanner && isLinkExpired) && (
            <div className="text-center">
              <ExpirationCountdown
                expiresAt={paymentLinkExpiresAt}
                variant="inline"
              />
            </div>
          )}
        </div>
      )}

      {/* ── Update Shipment CTA ── */}
      {showUpdateBtn && onUpdateShipment && (
        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-brand-blue/10 rounded-xl shrink-0">
              <FiRefreshCw className="w-5 h-5 text-brand-blue" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 text-sm mb-1">
                Update Shipment
              </h4>
              <p className="text-xs text-gray-500 font-medium leading-relaxed mb-4">
                Select a new rate or renew an expired invoice. Your existing
                shipment and invoice will be updated.
              </p>
              <Button
                variant="outline"
                onClick={onUpdateShipment}
                className="rounded-xl"
              >
                <FiRefreshCw className="mr-2 w-4 h-4" />
                Update Shipment
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

InvoiceReceiptView.displayName = "InvoiceReceiptView";
