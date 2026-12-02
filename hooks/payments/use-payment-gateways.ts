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
 * Picks the default payment gateway for the current user, currency, and
 * active gateway availability.
 */
export function pickDefaultGateway(params: {
  isPolishUser: boolean;
  isEUR: boolean;
  stripeAvailable: boolean;
  payuAvailable: boolean;
}): "stripe" | "payu" {
  const canUsePayu = params.payuAvailable && !params.isEUR;
  if (params.isPolishUser && canUsePayu) return "payu";
  if (params.stripeAvailable) return "stripe";
  if (canUsePayu) return "payu";
  return "stripe";
}
