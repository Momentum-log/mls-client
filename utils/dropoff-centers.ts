import type { DropoffCenter, DropoffCenterAddress } from "@/types/location";

/**
 * Extracts a safe string representation from an `operatingHours` entry,
 * preventing React "Objects are not valid as a React child" crashes when a
 * carrier returns structured `{ open, close }` objects or arrays.
 */
export function formatOperatingHoursSummary(
  operatingHours: unknown,
): string | null {
  if (!operatingHours) return null;
  if (typeof operatingHours === "string") return operatingHours.trim() || null;
  if (typeof operatingHours !== "object") return null;

  const entries = Array.isArray(operatingHours)
    ? operatingHours
    : Object.values(operatingHours as Record<string, unknown>);

  for (const entry of entries) {
    if (typeof entry === "string" && entry.trim()) return entry.trim();
    if (entry && typeof entry === "object") {
      const obj = entry as Record<string, unknown>;
      const open = obj.open ?? obj.openTime ?? obj.from;
      const close = obj.close ?? obj.closeTime ?? obj.to;
      if (typeof open === "string" && typeof close === "string") {
        return `${open}–${close}`;
      }
      const hours = obj.hours ?? obj.display ?? obj.label;
      if (typeof hours === "string" && hours.trim()) return hours.trim();
    }
  }

  return null;
}

function normalizeAddress(raw: unknown): DropoffCenterAddress {
  if (!raw || typeof raw !== "object") {
    return { streetLines: [], city: "", postalCode: "", countryCode: "" };
  }
  const obj = raw as Record<string, unknown>;
  const rawStreets = obj.streetLines ?? obj.street ?? obj.addressLine1;
  const streetLines = Array.isArray(rawStreets)
    ? rawStreets.filter((s): s is string => typeof s === "string" && s.trim().length > 0)
    : typeof rawStreets === "string" && rawStreets.trim()
      ? [rawStreets.trim()]
      : [];

  return {
    streetLines,
    city: typeof obj.city === "string" ? obj.city : "",
    stateOrProvinceCode:
      typeof obj.stateOrProvinceCode === "string"
        ? obj.stateOrProvinceCode
        : undefined,
    postalCode:
      typeof obj.postalCode === "string"
        ? obj.postalCode
        : typeof obj.zip === "string"
          ? obj.zip
          : "",
    countryCode: typeof obj.countryCode === "string" ? obj.countryCode : "",
  };
}

function normalizeOperatingHoursRecord(
  raw: unknown,
): Record<string, string> | undefined {
  if (!raw) return undefined;
  const summary = formatOperatingHoursSummary(raw);
  if (!summary) return undefined;
  return { default: summary };
}

/**
 * Unwraps and normalizes the `/shipments/:id/dropoff-centers` response so
 * callers always receive a safe `DropoffCenter[]` regardless of envelope shape
 * (`[...]`, `{ data: [...] }`, `{ centers: [...] }`, `{ dropoffCenters: [...] }`,
 * `{ locations: [...] }`) or missing/malformed nested fields.
 */
export function normalizeDropoffCenters(payload: unknown): DropoffCenter[] {
  let list: unknown[] = [];

  if (Array.isArray(payload)) {
    list = payload;
  } else if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const nested = obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : null;

    const candidates = [
      obj.centers,
      obj.dropoffCenters,
      obj.locations,
      obj.data,
      nested?.centers,
      nested?.dropoffCenters,
      nested?.locations,
    ];

    const found = candidates.find((c) => Array.isArray(c));
    if (Array.isArray(found)) {
      list = found;
    }
  }

  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => {
      const parsedDist = Number(item.distanceKm ?? item.distance);
      const distanceKm = Number.isFinite(parsedDist) ? parsedDist : Number.NaN;
      const centerName =
        (typeof item.centerName === "string" && item.centerName.trim()) ||
        (typeof item.name === "string" && item.name.trim()) ||
        "Drop-off point";

      return {
        id: typeof item.id === "string" ? item.id : undefined,
        centerName,
        address: normalizeAddress(item.address),
        distanceKm,
        operatingHours: normalizeOperatingHoursRecord(item.operatingHours),
        carrierCapabilities: Array.isArray(item.carrierCapabilities)
          ? item.carrierCapabilities.filter((c): c is string => typeof c === "string")
          : undefined,
        locationType:
          typeof item.locationType === "string" ? item.locationType : undefined,
      };
    });
}
