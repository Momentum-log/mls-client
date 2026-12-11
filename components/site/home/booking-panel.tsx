"use client";

import React, { FC, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { cn } from "@/utils/cn";
import { Input } from "@/components/ui/input";
import PhoneInput from "@/components/ui/phone-input";
import { useAuthStore } from "@/store/auth-store";
import { LocationAutocomplete } from "@/components/ui/location-autocomplete";
import QuoteResults from "@/components/shipping/quote-results";
import { useGetShippingQuote } from "@/hooks/shipments/use-shipments";
import { useCountryStore } from "@/store/country-store";
import { getOrSetGuestId } from "@/utils/auth-helper";
import { handleApiError } from "@/utils/error-handler";
import {
  getEstimatePayload,
  transformShippingData,
} from "@/app/(marketing)/shipping-estimate/utils";
import CurrencyToggle from "@/components/shipping/currency-toggle";
import type { AutocompleteSuggestion, PlaceDetails } from "@/types/location";
import type { SiteCopy } from "@/components/site/copy";
import { localePath, type SiteLocale } from "@/utils/site-locale";
import {
  applyManualParts,
  getMissingAddressFields,
  isNonPostalCountry,
  isPlaceholderPostalCode,
  resolveStreetAddress,
  type MissingAddressField,
} from "@/utils/address-helpers";

const PRESETS = [
  { id: "envelope", dims: { length: 35, width: 25, height: 2 }, weight: 0.5 },
  { id: "small", dims: { length: 30, width: 20, height: 15 }, weight: 2 },
  { id: "medium", dims: { length: 40, width: 30, height: 30 }, weight: 8 },
  { id: "large", dims: { length: 60, width: 40, height: 40 }, weight: 20 },
] as const;

type PresetId = (typeof PRESETS)[number]["id"] | "custom";

interface CustomSize {
  length: string;
  width: string;
  height: string;
  weight: string;
  dimUnit: "CM" | "IN";
  weightUnit: "KG" | "LB";
}

const EMPTY_CUSTOM: CustomSize = {
  length: "",
  width: "",
  height: "",
  weight: "",
  dimUnit: "CM",
  weightUnit: "KG",
};

/** Parcels this heavy go to the freight team (the "Over 70 kg?" link). */
const MAX_WEIGHT_KG = 70;
const KG_PER_LB = 0.45359237;
type Tab = "quote" | "track";

/** Shortest plausible international number, in digits without the `+`. */
const MIN_PHONE_DIGITS = 7;

/** Address as the quote API wants it. */
const toLocation = (place: PlaceDetails) => ({
  countryCode: place.countryCode,
  stateOrProvinceCode: place.stateCode,
  city: place.city,
  postalCode: place.zip?.trim() || "",
  streetLines: [place.street || place.formattedAddress],
});

/** Address parts Google can leave out that the panel lets the user type. */
type ManualPart = Exclude<MissingAddressField, "street">;

const EMPTY_MANUAL: Record<ManualPart, string> = {
  city: "",
  state: "",
  postalCode: "",
};

interface AddressFieldProps {
  label: string;
  placeholder: string;
  copy: Pick<
    SiteCopy["home"]["panel"],
    | "postalCodeLabel"
    | "postalCodePlaceholder"
    | "cityLabel"
    | "cityPlaceholder"
    | "stateLabel"
    | "statePlaceholder"
  >;
  onSelect: (place: PlaceDetails | null) => void;
  onLoadingChange?: (loading: boolean) => void;
}

/**
 * Google Places field that keeps the user's selected suggestion visible,
 * resolves the street line, and reveals an inline input for each part Google
 * omitted (city, US/CA state, postal code), so the user can always finish the
 * address by hand instead of being stuck on a "pick another address" error.
 */
const AddressField: FC<AddressFieldProps> = ({
  label,
  placeholder,
  copy,
  onSelect,
  onLoadingChange,
}) => {
  const [text, setText] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<PlaceDetails | null>(null);
  const [missing, setMissing] = useState<ManualPart[]>([]);
  const [manual, setManual] = useState(EMPTY_MANUAL);

  const clearSelection = (): void => {
    setSelectedPlace(null);
    setMissing([]);
    setManual(EMPTY_MANUAL);
    onSelect(null);
  };

  const updateManual = (part: ManualPart, value: string): void => {
    if (!selectedPlace) return;
    const next = { ...manual, [part]: value };
    setManual(next);
    const updated = applyManualParts(selectedPlace, missing, next);
    onSelect(updated);
  };

  const manualFields: Record<
    ManualPart,
    { label: string; placeholder: string }
  > = {
    city: { label: copy.cityLabel, placeholder: copy.cityPlaceholder },
    state: { label: copy.stateLabel, placeholder: copy.statePlaceholder },
    postalCode: {
      label: copy.postalCodeLabel,
      placeholder: copy.postalCodePlaceholder,
    },
  };

  return (
    <div className="flex flex-col gap-2">
      <LocationAutocomplete
        label={label}
        placeholder={placeholder}
        value={text}
        onLoadingChange={onLoadingChange}
        onPendingSelect={clearSelection}
        onChange={(value) => {
          setText(value);
          clearSelection(); // typed text no longer matches the chosen place
        }}
        onPlaceSelect={(place: PlaceDetails, suggestion?: AutocompleteSuggestion) => {
          const displayLabel = suggestion?.description || place.formattedAddress;
          const resolvedStreet = resolveStreetAddress(place, suggestion);
          const enriched: PlaceDetails = {
            ...place,
            street: resolvedStreet || place.street,
          };
          const parts = getMissingAddressFields(enriched, enriched.street).filter(
            (part): part is ManualPart => part !== "street",
          );

          setText(displayLabel);
          setSelectedPlace(enriched);
          setMissing(parts);
          setManual(EMPTY_MANUAL);
          onSelect(applyManualParts(enriched, parts, EMPTY_MANUAL));
        }}
      />
      {selectedPlace &&
        missing.map((part) => (
          <Input
            key={part}
            label={manualFields[part].label}
            placeholder={manualFields[part].placeholder}
            value={manual[part]}
            onChange={(e) => updateManual(part, e.target.value)}
          />
        ))}
    </div>
  );
};

interface BookingPanelProps {
  copy: SiteCopy["home"]["panel"];
  locale: SiteLocale;
}

/**
 * Quote-or-track panel under the home hero. The quote tab prices the trip in
 * place: two Places addresses plus a package size go straight to the quote API.
 */
const BookingPanel: FC<BookingPanelProps> = ({ copy, locale }) => {
  const router = useRouter();
  const { currency, countryCode } = useCountryStore();
  const { mutate: getQuote, data, isPending, reset } = useGetShippingQuote();
  const { user } = useAuthStore();

  const [tab, setTab] = useState<Tab>("quote");
  const [pickup, setPickup] = useState<PlaceDetails | null>(null);
  const [dropoff, setDropoff] = useState<PlaceDetails | null>(null);
  const [pickupLoading, setPickupLoading] = useState(false);
  const [dropoffLoading, setDropoffLoading] = useState(false);
  const [preset, setPreset] = useState<PresetId>("small");
  const [custom, setCustom] = useState<CustomSize>(EMPTY_CUSTOM);
  // Guest estimates need a contact; signed-in customers start with their own.
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [error, setError] = useState<string | null>(null);
  const [trackingId, setTrackingId] = useState("");

  const quote = data ? transformShippingData(data) : undefined;

  const seePrices = (event: React.FormEvent): void => {
    event.preventDefault();
    if (!pickup || !dropoff) {
      setError(copy.pickAddresses);
      return;
    }
    const isPlaceIncomplete = (place: PlaceDetails): boolean => {
      const cc = place.countryCode?.trim().toUpperCase() || "";
      if (!cc || !place.city?.trim()) return true;
      if ((cc === "US" || cc === "CA") && !place.stateCode?.trim()) return true;
      return false;
    };
    if (isPlaceIncomplete(pickup) || isPlaceIncomplete(dropoff)) {
      setError(copy.incompleteAddress);
      return;
    }
    const pickupMissingZip =
      isPlaceholderPostalCode(pickup.zip) &&
      !isNonPostalCountry(pickup.countryCode);
    const dropoffMissingZip =
      isPlaceholderPostalCode(dropoff.zip) &&
      !isNonPostalCountry(dropoff.countryCode);
    if (pickupMissingZip || dropoffMissingZip) {
      setError(copy.postalCodeRequired);
      return;
    }
    if (phone.replace(/\D/g, "").length < MIN_PHONE_DIGITS) {
      setError(copy.phoneRequired);
      return;
    }
    let pkg: {
      weight: { value: number; units: "KG" | "LB" };
      dimensions: { length: number; width: number; height: number; units: "CM" | "IN" };
    };
    if (preset === "custom") {
      const num = (value: string): number => Number(value.replace(",", "."));
      const dims = { length: num(custom.length), width: num(custom.width), height: num(custom.height) };
      const weight = num(custom.weight);
      if (![...Object.values(dims), weight].every((n) => Number.isFinite(n) && n > 0)) {
        setError(copy.customInvalid);
        return;
      }
      const weightKg = custom.weightUnit === "LB" ? weight * KG_PER_LB : weight;
      if (weightKg >= MAX_WEIGHT_KG) {
        setError(copy.customHeavy);
        return;
      }
      pkg = {
        weight: { value: weight, units: custom.weightUnit },
        dimensions: { ...dims, units: custom.dimUnit },
      };
    } else {
      const size = PRESETS.find((p) => p.id === preset) ?? PRESETS[1];
      pkg = {
        weight: { value: size.weight, units: "KG" },
        dimensions: { ...size.dims, units: "CM" },
      };
    }
    setError(null);
    const payload = getEstimatePayload(
      {
        ...toLocation(pickup),
        email: email.trim(),
        phoneNumber: phone,
        // A signed-in customer is the sender; a guest gives no name (W2a).
        personName: user?.name,
      },
      toLocation(dropoff),
      [pkg],
      getOrSetGuestId(),
      countryCode || undefined,
      undefined,
      currency,
    );
    getQuote(payload, {
      onError: (quoteError) => setError(handleApiError(quoteError).message),
    });
  };

  const track = (event: React.FormEvent): void => {
    event.preventDefault();
    const id = trackingId.trim().toUpperCase();
    if (id) router.push(localePath(locale, `/track-shipment/${encodeURIComponent(id)}`));
  };

  /** A changed input makes the shown prices and validation error stale. */
  const changed = (apply: () => void) => (): void => {
    apply();
    setError(null);
    reset();
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "quote", label: copy.tabQuote },
    { id: "track", label: copy.tabTrack },
  ];

  return (
    <div className="flex flex-col gap-[18px] rounded-3xl border border-gray-200 bg-white p-5 shadow-2xl shadow-gray-900/15 sm:px-6 sm:pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={copy.tabsLabel}
          className="grid w-full grid-cols-2 gap-1 rounded-[14px] bg-gray-100 p-1 sm:inline-flex sm:w-auto"
        >
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === tab}
              onClick={() => setTab(item.id)}
              className={cn(
                "h-10 rounded-[10px] px-[18px] text-[15px] font-bold",
                item.id === tab ? "bg-white text-brand-blue shadow-sm" : "text-gray-700",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        {tab === "quote" && (
          <CurrencyToggle label={copy.currency} />
        )}
      </div>

      {tab === "quote" ? (
        <>
          <form onSubmit={seePrices} className="flex flex-col gap-[18px]">
            <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
              <AddressField
                label={copy.pickup}
                placeholder={copy.addressPlaceholder}
                copy={copy}
                onLoadingChange={setPickupLoading}
                onSelect={(place) => changed(() => setPickup(place))()}
              />
              <AddressField
                label={copy.dropoff}
                placeholder={copy.addressPlaceholder}
                copy={copy}
                onLoadingChange={setDropoffLoading}
                onSelect={(place) => changed(() => setDropoff(place))()}
              />
            </div>
            <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
              <Input
                label={copy.email}
                type="email"
                required
                autoComplete="email"
                placeholder={copy.emailPlaceholder}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
              />
              <div>
                <label htmlFor="quick-quote-phone" className="mb-2 block text-sm font-semibold text-gray-700">
                  {copy.phone}
                </label>
                <PhoneInput
                  id="quick-quote-phone"
                  value={phone}
                  onChange={(value) => {
                    setPhone(value);
                    setError(null);
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={isPending || pickupLoading || dropoffLoading}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 text-base font-bold text-white hover:bg-brand-yellow hover:text-foreground hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)] focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)] active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-60"
              >
                {copy.seePrices}
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </div>
            <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0">
              <legend className="float-left mr-1 p-0 text-[13px] font-semibold text-gray-500">
                {copy.quickSizes}:
              </legend>
              {PRESETS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === preset}
                  onClick={changed(() => setPreset(item.id))}
                  className={cn(
                    "h-9 rounded-full px-3 text-[13px] font-semibold",
                    item.id === preset
                      ? "border-2 border-brand-blue bg-brand-blue-tint text-brand-blue"
                      : "border border-gray-200 bg-white text-gray-700",
                  )}
                >
                  {copy.presets[item.id]} · {item.dims.length}×{item.dims.width}×{item.dims.height} cm ·{" "}
                  {item.weight} kg
                </button>
              ))}
              <button
                type="button"
                aria-pressed={preset === "custom"}
                onClick={changed(() => setPreset("custom"))}
                className={cn(
                  "h-9 rounded-full px-3 text-[13px] font-semibold",
                  preset === "custom"
                    ? "border-2 border-brand-blue bg-brand-blue-tint text-brand-blue"
                    : "border border-gray-200 bg-white text-gray-700",
                )}
              >
                {copy.customSize}
              </button>
              <span className="text-[13px] text-gray-500">
                {copy.heavy}{" "}
                <Link
                  href={`${localePath(locale, "/freight")}#enquiry`}
                  className="font-bold text-brand-blue"
                >
                  {copy.heavyLink}
                </Link>
              </span>
            </fieldset>
            {preset === "custom" && (
              <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 p-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(["length", "width", "height", "weight"] as const).map((key) => (
                    <Input
                      key={key}
                      id={`quick-quote-${key}`}
                      label={`${copy[key]} (${key === "weight" ? custom.weightUnit.toLowerCase() : custom.dimUnit.toLowerCase()})`}
                      inputMode="decimal"
                      value={custom[key]}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCustom((prev) => ({ ...prev, [key]: value }));
                        reset();
                      }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  {(
                    [
                      { name: "dimUnit", options: ["CM", "IN"], label: copy.dimUnitLabel },
                      { name: "weightUnit", options: ["KG", "LB"], label: copy.weightUnitLabel },
                    ] as const
                  ).map((group) => (
                    <div
                      key={group.name}
                      role="group"
                      aria-label={group.label}
                      className="inline-flex rounded-full bg-gray-100 p-[3px]"
                    >
                      {group.options.map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          aria-pressed={custom[group.name] === unit}
                          onClick={() => {
                            setCustom((prev) => ({ ...prev, [group.name]: unit }));
                            reset();
                          }}
                          className={cn(
                            "h-8 min-w-[44px] rounded-full px-3 text-[13px] font-bold",
                            custom[group.name] === unit ? "bg-white text-brand-blue" : "text-gray-600",
                          )}
                        >
                          {unit.toLowerCase()}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {error && (
              <p role="alert" className="m-0 rounded-xl bg-warning-bg px-3.5 py-3 text-sm font-medium text-warning-fg">
                {error}
              </p>
            )}
          </form>
          {(isPending || quote) && (
            <QuoteResults
              rates={quote?.rates}
              errors={quote?.errors}
              notices={quote?.notices}
              footnote={quote?.footnote}
              reverseChargeFootnote={quote?.reverseChargeFootnote}
              currency={currency}
              hasResult={!!quote}
              isLoading={isPending}
              onReviewAddresses={() => reset()}
              draftContext={
                pickup && dropoff
                  ? {
                      pickup: {
                        street: pickup.street || pickup.formattedAddress || "",
                        city: pickup.city || "",
                        postalCode: pickup.zip || "",
                        country: pickup.countryCode || "",
                        stateOrProvinceCode: pickup.stateCode || "",
                        phone: phone || "",
                      },
                      dropoff: {
                        street: dropoff.street || dropoff.formattedAddress || "",
                        city: dropoff.city || "",
                        postalCode: dropoff.zip || "",
                        country: dropoff.countryCode || "",
                        stateOrProvinceCode: dropoff.stateCode || "",
                      },
                      packages: [
                        (() => {
                          const parseNum = (v: string, fallback: number) => {
                            const n = Number(v.replace(",", "."));
                            return Number.isFinite(n) && n > 0 ? n : fallback;
                          };
                          const rawWeight =
                            preset === "custom"
                              ? parseNum(custom.weight, 1)
                              : PRESETS.find((p) => p.id === preset)?.weight || 1;
                          const rawLen =
                            preset === "custom"
                              ? parseNum(custom.length, 20)
                              : PRESETS.find((p) => p.id === preset)?.dims.length || 20;
                          const rawWid =
                            preset === "custom"
                              ? parseNum(custom.width, 15)
                              : PRESETS.find((p) => p.id === preset)?.dims.width || 15;
                          const rawHgt =
                            preset === "custom"
                              ? parseNum(custom.height, 10)
                              : PRESETS.find((p) => p.id === preset)?.dims.height || 10;
                          const weightKg =
                            preset === "custom" && custom.weightUnit === "LB"
                              ? Number((rawWeight * KG_PER_LB).toFixed(2))
                              : rawWeight;
                          const dimFactor =
                            preset === "custom" && custom.dimUnit === "IN"
                              ? 2.54
                              : 1;
                          return {
                            id: "quote-pkg-1",
                            weight: weightKg,
                            length: Number((rawLen * dimFactor).toFixed(1)),
                            width: Number((rawWid * dimFactor).toFixed(1)),
                            height: Number((rawHgt * dimFactor).toFixed(1)),
                            description: "",
                            value: 100,
                            currency: currency || "PLN",
                          };
                        })(),
                      ],
                      currency,
                    }
                  : undefined
              }
            />
          )}
        </>
      ) : (
        <form onSubmit={track} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-[1_1_420px]">
              <Input
                label={copy.trackingLabel}
                placeholder={copy.trackingPlaceholder}
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="flex h-12 flex-1 items-center justify-center rounded-xl bg-foreground px-7 text-base font-bold text-white hover:bg-gray-800 hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-foreground,#111827)] focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-foreground,#111827)] active:scale-[0.98] transition-all duration-200 cursor-pointer sm:flex-none"
            >
              {copy.track}
            </button>
          </div>
          <p className="m-0 text-[13px] text-gray-500">{copy.trackHint}</p>
        </form>
      )}
    </div>
  );
};

export default BookingPanel;
