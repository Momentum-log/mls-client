import { useQuery } from "@tanstack/react-query";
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
  fallbackEnabled: true,
};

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

  return {
    ...query,
    gateways,
    stripeAvailable: gateways.stripe.available,
    payuAvailable: gateways.payu.available,
  };
}

/**
 * Picks the default payment gateway. Stripe is the default and the
 * recommended choice for every customer and both currencies, PLN included;
 * PayU stays available for anyone who picks it, and becomes the default only
 * when Stripe is switched off (MLS checklist #7).
 */
export function pickDefaultGateway(params: {
  isEUR: boolean;
  stripeAvailable: boolean;
  payuAvailable: boolean;
}): "stripe" | "payu" {
  if (params.stripeAvailable) return "stripe";
  if (params.payuAvailable && !params.isEUR) return "payu";
  return "stripe";
}
