"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  HelpCircle,
  Package,
  RotateCcw,
} from "lucide-react";
import { verifyPayment } from "@/api/payments";
import { VerifyPaymentResponse } from "@/types/payments";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { SupportButtons } from "@/components/ui/support-buttons";
import CopyButton from "@/components/ui/copy-button";
import { extractApiError } from "@/utils/error-handler";

/** PayU and Paystack can sit in PENDING for a while; stop polling after about two minutes. */
const MAX_PENDING_POLLS = 24;

/**
 * Payment verification screen matching PaymentStates.dc.html (2a states):
 * Confirming, PayU still processing ("Don't pay again"), Success, and Payment failed.
 */
export default function VerifyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");
  const shipmentId = searchParams.get("shipment_id");
  const orderId = searchParams.get("order_id");

  const hasSession = Boolean(sessionId || shipmentId || orderId);

  const [loading, setLoading] = useState(hasSession);
  const [result, setResult] = useState<VerifyPaymentResponse | null>(null);
  const [pollsExhausted, setPollsExhausted] = useState(false);

  const hasCalled = useRef(false);
  const pendingPolls = useRef(0);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    },
    [],
  );

  const runVerification = useCallback(async (): Promise<void> => {
    for (;;) {
      let data: VerifyPaymentResponse;
      try {
        const queryString = searchParams.toString();
        data = await verifyPayment(queryString ? `?${queryString}` : "");
      } catch (err: unknown) {
        console.error("Verification failed:", err);
        const { message } = extractApiError(err);
        data = {
          status: "FAILED",
          paymentStatus: "unknown",
          shipmentStatus: "FAILED",
          message: message || "Verification request failed.",
        };
      }
      setResult(data);

      if (data.status !== "PENDING") break;
      if (pendingPolls.current >= MAX_PENDING_POLLS) {
        setPollsExhausted(true);
        break;
      }
      pendingPolls.current += 1;
      await new Promise((resolve) => {
        pollTimer.current = setTimeout(
          resolve,
          (data.retryAfterSeconds ?? 5) * 1000,
        );
      });
    }
    setLoading(false);
  }, [searchParams]);

  const handleVerify = useCallback(() => {
    if (pollTimer.current) clearTimeout(pollTimer.current);
    pendingPolls.current = 0;
    setPollsExhausted(false);
    setLoading(true);
    runVerification();
  }, [runVerification]);

  useEffect(() => {
    if (!hasSession || hasCalled.current) return;
    hasCalled.current = true;
    runVerification();
  }, [hasSession, runVerification]);

  const isSuccess = result?.status === "SUCCESS" && Boolean(result?.trackingNumber);
  const isPending = result?.status === "PENDING";
  const shipmentRef = shipmentId || result?.trackingNumber;

  useEffect(() => {
    if (!isSuccess) return;
    const timer = setTimeout(() => {
      router.push(
        shipmentRef ? `/app/shipments/${shipmentRef}` : "/app/shipments",
      );
    }, 1800);
    return () => clearTimeout(timer);
  }, [isSuccess, shipmentRef, router]);

  if (!hasSession) {
    return (
      <div className="max-w-md mx-auto py-12">
        <section className="bg-white border border-gray-200 rounded-3xl p-8 text-center flex flex-col items-center gap-4">
          <span className="w-12 h-12 rounded-[14px] bg-danger-bg text-danger-fg inline-flex items-center justify-center">
            <AlertCircle className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="font-sans text-2xl font-bold text-gray-900">
            Invalid session
          </h1>
          <p className="text-sm text-gray-600">
            We couldn&apos;t identify your payment session. Please return to the
            dashboard.
          </p>
          <Link href="/app/dashboard" className="w-full pt-2">
            <Button variant="primary" size="lg" className="w-full">
              Go to dashboard
            </Button>
          </Link>
        </section>
      </div>
    );
  }

  if (isPending) {
    // PayU and Paystack can both answer PENDING; name the one in use.
    const gatewayName = result?.paymentGateway === "paystack" ? "Paystack" : "PayU";
    return (
      <div className="max-w-lg mx-auto py-12">
        <section
          aria-label={`${gatewayName} still processing`}
          className="bg-white border border-brand-yellow rounded-3xl p-7 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge kind="invoice" status="PENDING" small />
            <h1 className="font-sans text-lg font-bold text-gray-900">
              {gatewayName} hasn&apos;t confirmed it yet
            </h1>
          </div>
          <p className="text-sm leading-6 text-gray-700">
            <strong className="text-gray-900">Don&apos;t pay again.</strong>{" "}
            {pollsExhausted
              ? `We’ll email you as soon as ${gatewayName} confirms, and your shipment will update on its own.`
              : `This page updates by itself, and we’ll email you as soon as ${gatewayName} confirms.`}
          </p>
          {!pollsExhausted && (
            <div className="flex items-center gap-2.5 text-xs font-semibold text-gray-500">
              <span className="w-4 h-4 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
              <span>Checking status automatically…</span>
            </div>
          )}
          {pollsExhausted && (
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                variant="primary"
                size="sm"
                iconLeft={<RotateCcw strokeWidth={2} />}
                onClick={handleVerify}
              >
                Check again
              </Button>
              <Link
                href={
                  shipmentRef
                    ? `/app/shipments/${shipmentRef}`
                    : "/app/shipments"
                }
              >
                <Button
                  variant="ghost"
                  size="sm"
                  iconLeft={<Package strokeWidth={2} />}
                >
                  Go to shipment
                </Button>
              </Link>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto py-12">
        <section
          aria-label="Confirming"
          className="bg-white border border-gray-200 rounded-3xl p-8 text-center flex flex-col items-center gap-3"
        >
          <span
            aria-hidden="true"
            className="w-11 h-11 rounded-full border-4 border-info-bg border-t-brand-blue animate-spin"
          />
          <h1 className="font-sans text-lg font-bold text-gray-900">
            Confirming your payment…
          </h1>
          <p className="text-sm text-gray-600">
            This usually takes a few seconds.
          </p>
        </section>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <section className="bg-white border border-gray-200 rounded-3xl overflow-hidden">
          <div className="p-8 bg-eco-bg border-b border-success-bg flex flex-col items-center text-center gap-3">
            <span className="w-16 h-16 rounded-full bg-success-fg text-white inline-flex items-center justify-center">
              <Check className="w-8 h-8" strokeWidth={2.6} aria-hidden="true" />
            </span>
            <h1 className="font-sans text-2xl md:text-[28px] font-bold text-gray-900">
              Payment received. You&apos;re booked.
            </h1>
            <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-gray-700">
              <span>{result?.trackingNumber}</span>
              {result?.trackingNumber && (
                <CopyButton text={result.trackingNumber} />
              )}
            </div>
          </div>
          <div className="p-6 flex flex-col items-center gap-3 text-center">
            <span className="w-5 h-5 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-gray-600">
              Taking you to your shipment now…
            </p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-12">
      <section
        aria-label="Payment failed"
        className="bg-white border border-danger-tint rounded-3xl p-7 flex flex-col gap-4"
      >
        <div>
          <StatusBadge status="PAYMENT_FAILED" small />
        </div>
        <h1 className="font-sans text-xl font-bold text-gray-900">
          We couldn&apos;t process your payment
        </h1>
        <p className="text-sm text-gray-700">
          {result?.message ||
            "No charges were made. Try again or choose another method."}
        </p>

        <div className="p-3.5 rounded-xl bg-gray-50 text-xs text-gray-600">
          Reference:{" "}
          <span className="font-mono font-semibold text-gray-900">
            {(sessionId || shipmentId || orderId || "N/A").slice(0, 16)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            size="sm"
            iconLeft={<RotateCcw strokeWidth={2} />}
            onClick={handleVerify}
          >
            Try again
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconLeft={<HelpCircle strokeWidth={2} />}
            onClick={() => router.push("/app/dashboard")}
          >
            Back to dashboard
          </Button>
        </div>

        <div className="pt-3 border-t border-gray-100">
          <SupportButtons
            trackingNumber={shipmentRef || null}
            channels={["whatsapp", "email", "call"]}
            variant="grid"
          />
        </div>
      </section>
    </div>
  );
}
