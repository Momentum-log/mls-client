import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  cancelShipment,
  matchHsCodes,
  suggestHsCodes,
  getShippingQuote,
  getShippingEstimate,
  getShipmentHistory,
  getShipmentStats,
  createShipment,
  trackShipment,
  getShipment,
  withdrawCancellation,
} from "@/api/shipments";
import {
  ShipmentMutationPayload,
  ShippingEstimatePayload,
  ShippingEstimateResponse,
  Shipment,
  ShipmentStats,
  GetShipmentResponse,
  CancelShipmentResponse,
  HsCodeMatchRequest,
  HsCodeMatchResponse,
} from "@/types/shipping";
import { useMemo } from "react";
import { formatStatus, getShipmentDisplayName } from "@/utils/shipment-helper";
import { isActive, isDelivered, isTerminal } from "@/utils/shipment-status";
import { CreateShipmentResponse } from "@/types/invoice";

/**
 * Hook to get shipping estimates (rates).

 */
export const useGetShippingEstimate = (options?: {
  onSuccess?: (data: ShippingEstimateResponse) => void;
  onError?: (error: Error) => void;
}) => {
  return useMutation<ShippingEstimateResponse, Error, ShippingEstimatePayload>({
    mutationFn: getShippingEstimate,
    onSuccess: options?.onSuccess,
    onError: options?.onError,
  });
};

/**
 * Hook to get marketing quote rates.
 */
export const useGetShippingQuote = (options?: {
  onSuccess?: (data: ShippingEstimateResponse) => void;
  onError?: (error: Error) => void;
}) => {
  return useMutation<ShippingEstimateResponse, Error, ShippingEstimatePayload>({
    mutationFn: getShippingQuote,
    onSuccess: options?.onSuccess,
    onError: options?.onError,
  });
};

/**
 * Hook to create a new shipment.
 */
export const useCreateShipment = () => {
  return useMutation<CreateShipmentResponse, Error, ShipmentMutationPayload>({
    mutationFn: createShipment,
  });
};

/**
 * Hook to track a shipment.
 */
export const useTrackShipment = (trackingNumber: string) => {
  return useQuery({
    queryKey: ["shipment-track", trackingNumber],
    queryFn: () => trackShipment(trackingNumber),
    enabled: !!trackingNumber.trim(),
  });
};

/**
 * Hook to fetch all user shipments.
 */
export const useGetShipmentHistory = () => {
  return useQuery<Shipment[], Error>({
    queryKey: ["shipment-history"],
    queryFn: getShipmentHistory,
    staleTime: 30_000,
  });
};

/**
 * Hook to fetch one of the signed-in customer's shipments, by ID or tracking
 * number.
 *
 * The server answers 404 for another customer's shipment and 401 for a guest;
 * neither changes on retry, so neither is retried.
 */
export const useGetShipment = (trackingNumber: string) => {
  const queryClient = useQueryClient();
  return useQuery<GetShipmentResponse, Error>({
    queryKey: ["shipment", trackingNumber],
    queryFn: async () => {
      const previous = queryClient.getQueryData<GetShipmentResponse>([
        "shipment",
        trackingNumber,
      ])?.shipmentStatus;
      const data = await getShipment(trackingNumber);
      // The shipments list and dashboard cache the same status; drop them
      // when it moves so every screen shows what the server now holds.
      if (previous && previous !== data.shipmentStatus) {
        void queryClient.invalidateQueries({ queryKey: ["shipment-history"] });
      }
      return data;
    },
    enabled: !!trackingNumber.trim(),
    // Staff move shipments on from the admin console (status and timeline
    // change together on the server). Always re-read on return to the tab,
    // and poll every 15s while the parcel is still moving, so "current
    // status" follows the admin's change within seconds.
    staleTime: 0,
    refetchOnWindowFocus: "always",
    refetchInterval: (query) => {
      const status = query.state.data?.shipmentStatus;
      return status && isTerminal(status) ? false : 15_000;
    },
    retry: (failureCount, error) => {
      const status = (error as AxiosError).response?.status;
      if (status === 401 || status === 404) return false;
      return failureCount < 2;
    },
  });
};

/**
 * Cancels an unpaid shipment, or asks staff to cancel a paid one. The shipment
 * is re-read afterwards so the page shows the server's state, not a guess.
 */
export const useCancelShipment = (shipmentId: string) => {
  const queryClient = useQueryClient();

  return useMutation<CancelShipmentResponse, Error, string | undefined>({
    mutationFn: (reason) => cancelShipment(shipmentId, reason),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["shipment"] });
      queryClient.invalidateQueries({ queryKey: ["shipment-history"] });
    },
  });
};

/** Withdraws the shipment's open cancellation request. */
export const useWithdrawCancellation = (shipmentId: string) => {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, Error, void>({
    mutationFn: () => withdrawCancellation(shipmentId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["shipment"] });
    },
  });
};

/**
 * Hook for Dashboard Statistics.
 * Calculates detailed metrics from shipment history as the backend stats endpoint is limited.
 */
export const useShipmentStats = () => {
  const { data: shipments, isLoading, error } = useGetShipmentHistory();
  const { data: backendStats } = useQuery<ShipmentStats>({
    queryKey: ["shipment-stats-basic"],
    queryFn: getShipmentStats,
  });

  const stats = useMemo(() => {
    if (!shipments) {
      return {
        activeCount: 0,
        completedCount: 0,
        totalSpentLifetime: backendStats?.totalSpent || 0,
        totalSpentMonth: 0,
        recentShipments: [],
        currency: backendStats?.currency || "PLN",
      };
    }

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let activeCount = 0;
    let completedCount = 0;
    let totalSpentLifetime = 0;
    let totalSpentMonth = 0;

    // Filter and sort for recent shipments
    const sortedShipments = [...shipments].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    shipments.forEach((shipment) => {
      // "Active" means paid for and still moving. Previously this was
      // everything except DELIVERED and CANCELLED, which counted unpaid drafts
      // and outright failures toward the number on the dashboard.
      if (isDelivered(shipment.shipmentStatus)) {
        completedCount++;
      } else if (isActive(shipment.shipmentStatus)) {
        activeCount++;
      }

      // Logic for spend (only count successful/paid) - case insensitive
      const pStatus = (shipment.paymentStatus || "").toLowerCase();
      if (pStatus === "paid" || pStatus === "succeeded") {
        totalSpentLifetime += shipment.actualPrice || 0;

        const shipmentDate = new Date(shipment.createdAt);
        if (
          shipmentDate.getMonth() === currentMonth &&
          shipmentDate.getFullYear() === currentYear
        ) {
          totalSpentMonth += shipment.actualPrice || 0;
        }
      }
    });

    const enrichedRecentShipments = sortedShipments.map((s) => ({
      ...s,
      displayName: getShipmentDisplayName(s),
      formattedStatus: formatStatus(s.shipmentStatus),
    }));

    return {
      activeCount,
      completedCount,
      totalSpentLifetime,
      totalSpentMonth,
      recentShipments: enrichedRecentShipments,
      currency: shipments[0]?.currency || backendStats?.currency || "PLN",
    };
  }, [shipments, backendStats]);

  return {
    ...stats,
    isLoading,
    error,
  };
};

/** Suggests HS codes for customs item descriptions. */
export const useMatchHsCodes = () => {
  return useMutation<HsCodeMatchResponse, Error, HsCodeMatchRequest>({
    mutationFn: matchHsCodes,
  });
};

/** True when `q` is long enough to search: 2+ digits, or 3+ characters. */
export const isHsSearchable = (q: string) => {
  const term = q.trim();
  return /^[\d\s.]+$/.test(term) ? term.replace(/\D/g, "").length >= 2 : term.length >= 3;
};

/**
 * HS code suggestions for an already debounced term. Each term is cached, and
 * a superseded request is cancelled through the query's abort signal.
 */
export const useSuggestHsCodes = (q: string, lang: "en" | "pl") => {
  const term = q.trim();
  return useQuery({
    queryKey: ["hs-code-suggest", lang, term.toLowerCase()],
    queryFn: ({ signal }) => suggestHsCodes(term, lang, signal),
    enabled: isHsSearchable(term),
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
};
