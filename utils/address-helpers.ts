import type { AutocompleteSuggestion, PlaceDetails } from "@/types/location";

/** Carrier street line maximum length (FedEx/DHL streetLines[0]). */
export const MAX_STREET_LENGTH = 35;

const PLUS_CODE_REGEX = /^[A-Z0-9]{4,8}\+[A-Z0-9]{2,3}(?:\s|$)/i;

/**
 * ISO 3166-1 alpha-2 country/territory codes that do not use postal codes.
 * Kept aligned with mls-server/src/utils/postal-countries.ts.
 */
export const NON_POSTAL_COUNTRIES: ReadonlySet<string> = new Set([
  "AE",
  "AG",
  "AO",
  "AW",
  "BF",
  "BI",
  "BJ",
  "BO",
  "BQ",
  "BS",
  "BW",
  "BZ",
  "CD",
  "CF",
  "CG",
  "CI",
  "CK",
  "CM",
  "CW",
  "DJ",
  "DM",
  "ER",
  "FJ",
  "GA",
  "GD",
  "GH",
  "GM",
  "GQ",
  "GY",
  "HK",
  "KI",
  "KM",
  "KN",
  "KP",
  "LY",
  "ML",
  "MO",
  "MR",
  "NR",
  "NU",
  "QA",
  "RW",
  "SB",
  "SC",
  "SL",
  "SR",
  "ST",
  "SX",
  "SY",
  "TD",
  "TG",
  "TK",
  "TL",
  "TO",
  "TV",
  "UG",
  "VU",
  "YE",
  "ZW",
]);

/**
 * Checks whether a string begins with a Google Plus Code (e.g. "8G4R+2X").
 *
 * @param value - Candidate address component
 * @returns True if the value looks like a Plus Code
 */
export function isPlusCode(value?: string | null): boolean {
  return Boolean(value && PLUS_CODE_REGEX.test(value.trim()));
}

/**
 * Checks whether a country does not use postal codes.
 *
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns True if postal codes are not used in this country
 */
export function isNonPostalCountry(countryCode?: string | null): boolean {
  if (!countryCode) return false;
  return NON_POSTAL_COUNTRIES.has(countryCode.trim().toUpperCase());
}

/**
 * Checks whether a postal code is empty or an all-zero placeholder
 * (e.g. "", "000", "00000", "00-000", "000 00", "00000-000").
 *
 * @param postalCode - Candidate postal code
 * @returns True if empty or all-zero placeholder
 */
export function isPlaceholderPostalCode(postalCode?: string | null): boolean {
  if (!postalCode) return true;
  const compact = postalCode.replace(/[\s-]+/g, "");
  return compact.length === 0 || /^0{3,}$/.test(compact);
}

/**
 * Resolves the street address line from Google Place Details and the selected
 * autocomplete suggestion:
 * 1. Full suggestion `description` when `<= 35` characters (and not a Plus Code).
 * 2. Valid parsed street (`street_number` + `route`).
 * 3. Suggestion `mainText` (or `details.name`) — kept intact even if `> 35` chars
 *    so validation prompts the user to trim it rather than silently cutting it.
 *
 * @param details - Resolved Google Place Details
 * @param suggestion - Autocomplete suggestion the user clicked
 * @returns Street line candidate (may be empty if no usable text exists)
 */
export function resolveStreetAddress(
  details: PlaceDetails,
  suggestion?: AutocompleteSuggestion | null,
): string {
  const description = suggestion?.description?.trim() || "";
  if (
    description &&
    !isPlusCode(description) &&
    description.length <= MAX_STREET_LENGTH
  ) {
    return description;
  }

  const parsedStreet =
    details.hasStreet !== false && details.street && !isPlusCode(details.street)
      ? details.street.trim()
      : "";
  if (parsedStreet) {
    return parsedStreet;
  }

  const mainText = suggestion?.mainText?.trim() || "";
  if (mainText && !isPlusCode(mainText)) {
    return mainText;
  }

  const placeName = details.name?.trim() || "";
  if (placeName && !isPlusCode(placeName)) {
    return placeName;
  }

  return "";
}

export type MissingAddressField = "street" | "city" | "state" | "postalCode";

/**
 * Identifies required address fields that Google Place Details omitted.
 *
 * @param details - Resolved Google Place Details
 * @param resolvedStreet - Street line produced by `resolveStreetAddress`
 * @returns Ordered list of missing field keys
 */
export function getMissingAddressFields(
  details: PlaceDetails,
  resolvedStreet: string,
): MissingAddressField[] {
  const missing: MissingAddressField[] = [];
  const country = details.countryCode?.trim().toUpperCase() || "";

  if (!resolvedStreet.trim()) {
    missing.push("street");
  }
  if (!details.city?.trim() || isPlusCode(details.city)) {
    missing.push("city");
  }
  if ((country === "US" || country === "CA") && !details.stateCode?.trim()) {
    missing.push("state");
  }
  if (
    country &&
    !isNonPostalCountry(country) &&
    (isPlaceholderPostalCode(details.zip) || isPlusCode(details.zip))
  ) {
    missing.push("postalCode");
  }

  return missing;
}

/**
 * Fills the parts Google omitted with what the user typed for them. Only the
 * listed `parts` are taken from `typed`; everything Google returned stays.
 *
 * @param place - Place Details the user picked
 * @param parts - Parts Google left out (from `getMissingAddressFields`)
 * @param typed - What the user typed for each part
 * @returns The place with the typed parts applied
 */
export function applyManualParts(
  place: PlaceDetails,
  parts: readonly Exclude<MissingAddressField, "street">[],
  typed: Readonly<Record<Exclude<MissingAddressField, "street">, string>>,
): PlaceDetails {
  const next: PlaceDetails = { ...place };
  if (parts.includes("city")) next.city = typed.city.trim();
  if (parts.includes("state")) {
    next.stateCode = typed.state.trim().toUpperCase();
  }
  if (parts.includes("postalCode")) next.zip = typed.postalCode.trim();
  return next;
}
