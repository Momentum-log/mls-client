import { useQuery } from "@tanstack/react-query";
import type { SupportedCurrency } from "@/types/country";
import {
  getPaymentGateways,
  type PaymentGatewaysResponse,
} from "@/api/payments";

const DEFAULT_GATEWAYS: PaymentGatewaysResponse = {
  stripe: {
    enabled: true,
    configured: true,
    available: true,
    currencies: ["PLN", "EUR"],
  },
  payu: {
    enabled: true,
    configured: true,
    available: true,
    currencies: ["PLN"],
  },
  // Off until the server says otherwise: never offer naira by default.
  paystack: {
    enabled: false,
    configured: false,
    available: false,
    currencies: ["NGN"],
  },
  fallbackEnabled: true,
};

export type PaymentMethod = "stripe" | "payu" | "paystack";

/**
 * Queries which online payment gateways are currently active on the backend.
 * Falls back to both gateways available while loading or if unreachable so the
 * server remains the authoritative gate.
 */
export function usePaymentGateways() {
  const query = useQuery({
    queryKey: ["payment-gateways"],
    queryFn: getPaymentGateways,
    staleTime: 60_000,
    retry: 1,
  });

  const gateways = query.data ?? DEFAULT_GATEWAYS;

  const paystackAvailable = Boolean(gateways.paystack?.available);

  return {
    ...query,
    gateways,
    stripeAvailable: gateways.stripe.available,
    payuAvailable: gateways.payu.available,
    paystackAvailable,
    /** Currencies the customer may pick: NGN only while Paystack is on. */
    offeredCurrencies: (paystackAvailable
      ? ["PLN", "EUR", "NGN"]
      : ["PLN", "EUR"]) as SupportedCurrency[],
  };
}

/**
 * Picks the default payment gateway. Naira is paid through Paystack only.
 * Otherwise Stripe is the default and the recommended choice for PLN and
 * EUR; PayU stays available for anyone who picks it, and becomes the default
 * only when Stripe is switched off (MLS checklist #7).
 */
export function pickDefaultGateway(params: {
  isEUR: boolean;
  isNGN?: boolean;
  stripeAvailable: boolean;
  payuAvailable: boolean;
}): PaymentMethod {
  if (params.isNGN) return "paystack";
  if (params.stripeAvailable) return "stripe";
  if (params.payuAvailable && !params.isEUR) return "payu";
  return "stripe";
}
