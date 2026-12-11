import { useQuery } from "@tanstack/react-query";
import {
  getAutocomplete,
  getPlaceDetails,
  lookupPostalCode,
} from "@/api/location";

/**
 * Hook to fetch address autocomplete suggestions.
 * @param input The search text
 * @param sessiontoken Optional session token for billing optimization
 * @param country Optional ISO-2 country code bias
 */
export const useAutocomplete = (
  input: string,
  sessiontoken?: string,
  country?: string,
) => {
  return useQuery({
    queryKey: ["locations", "autocomplete", input, sessiontoken, country],
    queryFn: () => getAutocomplete(input, sessiontoken, country),
    enabled: input.length > 2,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook to fetch full place details.
 * @param placeId The unique identifier for a place
 * @param sessiontoken Optional session token (should match autocomplete call)
 * @param attempt Optional monotonic attempt counter so retries start fresh
 */
export const usePlaceDetails = (
  placeId: string | null,
  sessiontoken?: string,
  attempt = 0,
) => {
  return useQuery({
    queryKey: ["locations", "place-details", placeId, sessiontoken, attempt],
    queryFn: () => getPlaceDetails(placeId!, sessiontoken),
    enabled: !!placeId,
    staleTime: 1000 * 60 * 60, // 1 hour
    retry: false,
  });
};

/**
 * Hook to resolve address components from a postal/ZIP code.
 */
export const usePostalLookup = (postalCode?: string, country?: string) => {
  const trimmed = (postalCode || "").trim();
  const normalizedCountry = (country || "").trim().toUpperCase();
  return useQuery({
    queryKey: ["locations", "postal-lookup", trimmed, normalizedCountry],
    queryFn: () =>
      lookupPostalCode({
        postalCode: trimmed,
        country: normalizedCountry || undefined,
      }),
    enabled: trimmed.length >= 3,
    staleTime: 1000 * 60 * 30,
    retry: false,
  });
};
