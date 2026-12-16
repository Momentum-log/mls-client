"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiCheck,
  FiTruck,
  FiMapPin,
  FiPackage,
  FiCreditCard,
  FiHome,
} from "react-icons/fi";
import { Address, Package } from "@/store/shipment-store";
import {
  HandoverPreference,
  RouteFootnote as Footnote,
  ShippingTier,
} from "@/types/shipping";
import HandoverChoice from "@/components/shipment/handover-choice";
import {
  defaultHandover,
  handoverProblem,
  toHandoverPayload,
} from "@/utils/handover";
import Button from "@/components/ui/button";
import {
  validateDiscountCode,
  type ValidatedDiscountResponse,
} from "@/api/discounts";
import {
  pickDefaultGateway,
  usePaymentGateways,
  type PaymentMethod,
} from "@/hooks/payments/use-payment-gateways";
import { extractApiError } from "@/utils/error-handler";
import { displayPrice } from "@/utils/price";
import PriceSummary from "@/components/shipping/price-summary";
import RouteFootnote from "@/components/shipping/route-footnote";
import { formatCurrency } from "@/utils/currency-formatter";

interface SummaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sender: Address | null;
  recipient: Address | null;
  packages: Package[];
  tier: ShippingTier | null;
  /** The currency the customer chose; the tier carries every offered one. */
  currency: string;
  footnote?: Footnote;
  reverseChargeFootnote?: Footnote;
  onFinalize: (
    paymentMethod: PaymentMethod,
    handover: HandoverPreference,
    discountCode?: string,
  ) => void;
  isLoading?: boolean;
}

/**
 * SummaryDrawer provides a high-fidelity final review of the shipment details.
 * It uses a side-drawer pattern on desktop and bottom-sheet on mobile.
 */
export default function SummaryDrawer({
  isOpen,
  onClose,
  sender,
  recipient,
  packages = [],
  tier,
  currency,
  footnote,
  reverseChargeFootnote,
  onFinalize,
  isLoading,
}: SummaryDrawerProps) {
  const price = tier ? displayPrice(tier, currency) : null;
  const isEUR = price?.currency === "EUR";
  // Naira is paid through Paystack only; Stripe and PayU take PLN/EUR.
  const isNGN = price?.currency === "NGN";
  const { stripeAvailable, payuAvailable, paystackAvailable } = usePaymentGateways();
  const canUsePayu = payuAvailable && !isEUR && !isNGN;
  const canUseStripe = stripeAvailable && !isNGN;
  const canUsePaystack = paystackAvailable && isNGN;
  const noPaymentGatewayAvailable =
    !canUseStripe && !canUsePayu && !canUsePaystack;
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>(
    "stripe",
  );

  const [handover, setHandover] = React.useState<HandoverPreference>(
    defaultHandover,
  );
  const [showHandoverProblem, setShowHandoverProblem] = React.useState(false);
  const problem = handoverProblem(handover);

  // Discount code state
  const [discountInput, setDiscountInput] = React.useState("");
  const [appliedDiscount, setAppliedDiscount] =
    React.useState<ValidatedDiscountResponse | null>(null);
  const [discountError, setDiscountError] = React.useState<string | null>(null);
  const [isValidatingDiscount, setIsValidatingDiscount] = React.useState(false);

  // A different service or currency invalidates any previewed discount.
  React.useEffect(() => {
    setHandover(defaultHandover());
    setShowHandoverProblem(false);
    setDiscountInput("");
    setAppliedDiscount(null);
    setDiscountError(null);
  }, [tier?.routingRef, price?.currency]);

  // Clear discount UI state whenever the drawer closes.
  React.useEffect(() => {
    if (!isOpen) {
      setDiscountInput("");
      setAppliedDiscount(null);
      setDiscountError(null);
    }
  }, [isOpen]);

  const handleApplyDiscount = async () => {
    if (!price || !discountInput.trim()) return;
    setIsValidatingDiscount(true);
    setDiscountError(null);
    try {
      const res = await validateDiscountCode({
        code: discountInput.trim(),
        orderGross: price.total,
        currency: price.currency,
        vatRatePercent: price.ratePercent ?? 0,
      });
      setAppliedDiscount(res);
    } catch (err) {
      setAppliedDiscount(null);
      setDiscountError(
        extractApiError(err).message || "Invalid or expired discount code.",
      );
    } finally {
      setIsValidatingDiscount(false);
    }
  };

  const finalPayableTotal = appliedDiscount
    ? appliedDiscount.breakdown.finalGross
    : (price?.total ?? 0);
  const isFreeWithDiscount = Boolean(appliedDiscount && finalPayableTotal <= 0);

  const handlePay = () => {
    if (problem) {
      setShowHandoverProblem(true);
      return;
    }
    onFinalize(
      paymentMethod,
      toHandoverPayload(handover),
      appliedDiscount?.code,
    );
  };

  React.useEffect(() => {
    if (!isOpen) return;
    setPaymentMethod(
      pickDefaultGateway({
        isEUR,
        isNGN,
        stripeAvailable,
        payuAvailable,
      }),
    );
  }, [isOpen, isEUR, isNGN, stripeAvailable, payuAvailable]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-white z-60 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">
                  Review Shipment
                </h3>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-0.5">
                  Final Confirmation
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-900 hover:border-gray-900 transition-all bg-white"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              {/* Route Summary */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FiMapPin className="text-brand-blue" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
                    Route Details
                  </h4>
                </div>
                <div className="grid grid-cols-1 gap-6 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                  <div className="relative pl-6 border-l-2 border-dashed border-gray-200">
                    <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-brand-blue" />
                    <p className="text-[10px] font-black uppercase tracking-tight text-gray-400 mb-1">
                      Pick-up From
                    </p>
                    <p className="font-bold text-gray-900">{sender?.name}</p>
                    <p className="text-xs text-gray-500">
                      {sender?.street}, {sender?.city}
                    </p>
                  </div>
                  <div className="relative pl-6 border-l-2 border-dashed border-transparent">
                    <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-brand-yellow" />
                    <p className="text-[10px] font-black uppercase tracking-tight text-gray-400 mb-1">
                      Drop-off To
                    </p>
                    <p className="font-bold text-gray-900">{recipient?.name}</p>
                    <p className="text-xs text-gray-500">
                      {recipient?.street}, {recipient?.city}
                    </p>
                  </div>
                </div>
              </div>

              {/* Package Summary */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FiPackage className="text-brand-blue" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
                    Package Specifications
                  </h4>
                </div>
                <div className="space-y-3">
                  {packages.map((pkgItem, index) => (
                    <div key={pkgItem.id || index} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-50">
                        <span className="text-sm font-medium text-gray-500">
                          Package #{index + 1} Description
                        </span>
                        <span className="text-sm font-bold text-gray-900">
                          {pkgItem.description || "N/A"}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-[10px] font-black uppercase tracking-tight text-gray-400 mb-1">
                            Weight
                          </p>
                          <p className="text-base font-black text-gray-900">
                            {pkgItem.weight} <span className="text-[10px]">KG</span>
                          </p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-[10px] font-black uppercase tracking-tight text-gray-400 mb-1">
                            Dims
                          </p>
                          <p className="text-xs font-black text-gray-900">
                            {pkgItem.length}x{pkgItem.width}x{pkgItem.height}
                          </p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-[10px] font-black uppercase tracking-tight text-gray-400 mb-1">
                            Value
                          </p>
                          <p className="text-base font-black text-gray-900">
                            {pkgItem.value}{" "}
                            <span className="text-[10px]">{pkgItem.currency}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Service */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FiTruck className="text-brand-blue" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
                    Selected Service
                  </h4>
                </div>
                <div className="bg-brand-blue text-white rounded-2xl p-6 relative overflow-hidden group">
                  <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <FiTruck className="w-32 h-32" />
                  </div>
                  <div className="relative z-10">
                    <h5 className="text-xl font-black tracking-tight">
                      {tier?.label}
                    </h5>
                    <p className="text-brand-yellow text-xs font-bold uppercase tracking-widest mt-1">
                      {tier?.deliveryDescription || "Standard Express"}
                    </p>
                    <div className="mt-6 flex items-baseline gap-2 border-t border-white/10 pt-4">
                      <span className="text-3xl font-black text-white">
                        {price ? formatCurrency(price.total, price.currency) : null}
                      </span>
                      <span className="text-sm font-bold opacity-60 uppercase">
                        {price?.currency}
                      </span>
                    </div>
                    {price && (
                      <PriceSummary price={price} tone="dark" className="mt-4" />
                    )}
                  </div>
                </div>

                {tier && tier.warnings.length > 0 && (
                  <ul className="m-0 list-none space-y-1 p-0 px-1">
                    {tier.warnings.map((warning) => (
                      <li key={warning} className="text-xs font-medium leading-relaxed text-gray-500">
                        {warning}
                      </li>
                    ))}
                  </ul>
                )}

                <RouteFootnote
                  footnote={footnote}
                  reverseCharge={reverseChargeFootnote}
                  className="px-1"
                />

                <p className="text-xs text-gray-500 font-medium leading-relaxed px-1">
                  After payment we&apos;ll email your printable label and add
                  it to your shipment page.
                </p>
              </div>

              {/* Handover: decided before paying */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FiHome className="text-brand-blue" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
                    How will the parcel leave you?
                  </h4>
                </div>
                <HandoverChoice
                  value={handover}
                  onChange={(next) => {
                    setHandover(next);
                    setShowHandoverProblem(false);
                  }}
                  problem={showHandoverProblem ? problem : null}
                />
              </div>

              {/* Discount Code */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
                  Discount Code
                </h4>
                <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={discountInput}
                      onChange={(e) => {
                        setDiscountInput(e.target.value.toUpperCase());
                        setDiscountError(null);
                      }}
                      placeholder="Enter promo or discount code"
                      disabled={Boolean(appliedDiscount) || isValidatingDiscount}
                      className="flex-1 h-10 rounded-xl border border-gray-200 px-3 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand-blue disabled:bg-gray-50"
                    />
                    {appliedDiscount ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setAppliedDiscount(null);
                          setDiscountInput("");
                          setDiscountError(null);
                        }}
                      >
                        Remove
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleApplyDiscount}
                        isLoading={isValidatingDiscount}
                        disabled={!discountInput.trim() || isValidatingDiscount}
                      >
                        Apply
                      </Button>
                    )}
                  </div>
                  {discountError && (
                    <p className="text-xs font-semibold text-red-600 m-0">
                      {discountError}
                    </p>
                  )}
                  {appliedDiscount && price && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs space-y-1">
                      <div className="flex justify-between text-gray-600">
                        <span>Original price</span>
                        <span className="font-mono line-through">
                          {formatCurrency(
                            appliedDiscount.breakdown.originalGross,
                            price.currency,
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-emerald-700">
                        <span>
                          Discount ({appliedDiscount.code})
                          {!appliedDiscount.includesVat ? " · subtotal only" : ""}
                        </span>
                        <span className="font-mono">
                          -
                          {formatCurrency(
                            appliedDiscount.breakdown.discountAmount,
                            price.currency,
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between font-black text-gray-900 pt-1 border-t border-emerald-200">
                        <span>New total</span>
                        <span className="font-mono">
                          {formatCurrency(finalPayableTotal, price.currency)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Method Selector (hidden when 100% discount covers full total) */}
              {!isFreeWithDiscount && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FiCreditCard className="text-brand-blue" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
                    Payment Method
                  </h4>
                </div>
                <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-3">
                  {canUseStripe && (
                    <label
                      className={`flex p-4 border rounded-xl cursor-pointer transition-all ${
                        paymentMethod === "stripe"
                          ? "border-brand-blue bg-brand-blue/5 ring-1 ring-brand-blue"
                          : "border-gray-200 hover:border-brand-blue/50"
                      }`}
                    >
                      <div className="flex items-center h-5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="stripe"
                          className="w-4 h-4 text-brand-blue border-gray-300 focus:ring-brand-blue"
                          checked={paymentMethod === "stripe"}
                          onChange={(e) =>
                            setPaymentMethod(e.target.value as PaymentMethod)
                          }
                        />
                      </div>
                      <div className="ml-3 flex-1">
                        <span className="block text-sm font-bold text-gray-900">
                          Stripe
                        </span>
                        <span className="block text-xs text-gray-500 mt-1">
                          Visa, Mastercard, Google Pay, Apple Pay
                        </span>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-brand-blue-tint text-brand-blue self-start">
                        Recommended
                      </span>
                    </label>
                  )}

                  {canUsePaystack && (
                    <label
                      className={`flex p-4 border rounded-xl cursor-pointer transition-all ${
                        paymentMethod === "paystack"
                          ? "border-brand-blue bg-brand-blue/5 ring-1 ring-brand-blue"
                          : "border-gray-200 hover:border-brand-blue/50"
                      }`}
                    >
                      <div className="flex items-center h-5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="paystack"
                          className="w-4 h-4 text-brand-blue border-gray-300 focus:ring-brand-blue"
                          checked={paymentMethod === "paystack"}
                          onChange={(e) =>
                            setPaymentMethod(e.target.value as PaymentMethod)
                          }
                        />
                      </div>
                      <div className="ml-3 flex-1">
                        <span className="block text-sm font-bold text-gray-900">
                          Paystack
                        </span>
                        <span className="block text-xs text-gray-500 mt-1">
                          Pay in naira: card, bank transfer, USSD
                        </span>
                      </div>
                    </label>
                  )}

                  {payuAvailable && !isNGN && (
                    <label
                      className={`flex p-4 border rounded-xl transition-all ${
                        isEUR
                          ? "border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed"
                          : paymentMethod === "payu"
                            ? "border-brand-blue bg-brand-blue/5 ring-1 ring-brand-blue cursor-pointer"
                            : "border-gray-200 hover:border-brand-blue/50 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center h-5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="payu"
                          className="w-4 h-4 text-brand-blue border-gray-300 focus:ring-brand-blue disabled:opacity-50"
                          checked={paymentMethod === "payu"}
                          disabled={isEUR}
                          onChange={(e) =>
                            setPaymentMethod(e.target.value as PaymentMethod)
                          }
                        />
                      </div>
                      <div className="ml-3 flex-1">
                        <span className="block text-sm font-bold text-gray-900">
                          PayU
                        </span>
                        <span className="block text-xs text-gray-500 mt-1">
                          {isEUR
                            ? "PayU only supports PLN payments"
                            : "BLIK, Bank transfer, Polish cards"}
                        </span>
                      </div>
                    </label>
                  )}

                  {noPaymentGatewayAvailable && (
                    <p className="text-xs font-medium text-danger-fg">
                      Online payment is currently unavailable for this currency.
                      Please contact support.
                    </p>
                  )}
                </div>
              </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-white">
              <Button
                variant="primary"
                size="lg"
                className="w-full h-14 rounded-2xl text-lg font-black shadow-xl shadow-brand-blue/20"
                onClick={handlePay}
                isLoading={isLoading}
                disabled={
                  isLoading || (!isFreeWithDiscount && noPaymentGatewayAvailable)
                }
              >
                {isFreeWithDiscount
                  ? "Complete Shipment (Paid with Discount)"
                  : "Create Shipment"}{" "}
                <FiCheck className="ml-2" />
              </Button>
              <p className="text-[11px] text-center text-gray-500 font-medium mt-4 leading-relaxed">
                By clicking create, you agree to our{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  className="text-brand-blue hover:underline font-semibold"
                >
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
                <Link
                  href="/refund-policy"
                  target="_blank"
                  className="text-brand-blue hover:underline font-semibold"
                >
                  Cancellations, Refunds &amp; Complaints Policy
                </Link>
                .
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
