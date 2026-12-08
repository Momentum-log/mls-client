"use client";

import React, { useEffect, useRef, useState } from "react";
import { useFormikContext } from "formik";
import {
  useCountries,
  useStates,
  useCities,
} from "@/hooks/location/use-location";
import { usePostalLookup } from "@/hooks/location/use-google-places";
import { useDebounce } from "@/hooks/use-debounce";
import { Select } from "@/components/ui/select";
import {
  FaCity,
  FaMapLocationDot,
  FaGlobe,
  FaMapPin,
  FaMagnifyingGlass,
} from "react-icons/fa6";
import { Input } from "@/components/ui/input";
import { LocationAutocomplete } from "@/components/ui/location-autocomplete";
import PhoneInput from "@/components/ui/phone-input";

import { AutocompleteSuggestion, PlaceDetails } from "@/types/location";
import { cn } from "@/utils/cn";
import { FaEnvelope } from "react-icons/fa6";
import { useSiteLocale } from "@/hooks/use-site-locale";
import {
  getMissingAddressFields,
  isNonPostalCountry,
  isPlaceholderPostalCode,
  isPlusCode,
  MAX_STREET_LENGTH,
  resolveStreetAddress,
  type MissingAddressField,
} from "@/utils/address-helpers";

/**
 * The form this sits in: flat, or with the address nested under `prefix`.
 * Field names vary by caller, so values are read by key.
 */
type AddressFormValues = Record<string, unknown>;

interface AddressFieldsProps {
  prefix?: string; // e.g. "pickup" or "dropoff" or undefined for flat structure
}

const AddressFields: React.FC<AddressFieldsProps> = ({ prefix }) => {
  const { locale } = useSiteLocale();
  const isPl = locale === "pl";
  const {
    values,
    setFieldValue,
    setFieldTouched,
    validateForm,
    errors,
    touched,
    handleBlur,
  } = useFormikContext<AddressFormValues>();

  // Helper to get field name with optional prefix
  const getFieldName = (name: string) => (prefix ? `${prefix}.${name}` : name);

  // Extract nested or flat values
  const countryKey = prefix ? "countryCode" : "country";
  const stateKey = "stateOrProvinceCode";
  const cityKey = "city";
  const zipKey = "postalCode";
  const streetKey = "street";
  const emailKey = "email";
  const phoneKey = "phoneNumber";

  const readValue = (key: string) => {
    const bag = (prefix ? values[prefix] : values) as
      | Record<string, string | undefined>
      | undefined;
    return bag?.[key];
  };

  const countryValue = readValue(countryKey);
  const stateValue = readValue(stateKey);
  const cityValue = readValue(cityKey);
  const zipValue = readValue(zipKey);
  const streetValue = readValue(streetKey);
  const emailValue = readValue(emailKey);
  const phoneValue = readValue(phoneKey);

  // React Query Hooks
  const { data: countries = [] } = useCountries();
  const { data: states = [] } = useStates(countryValue);
  const { data: cities = [] } = useCities(
    countryValue,
    stateValue,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [missingFields, setMissingFields] = useState<MissingAddressField[]>([]);
  const lastAutoAppliedZipRef = useRef<string>("");
  const placeSelectedZipRef = useRef<string>("");
  const liveZip = (zipValue || "").trim();
  const debouncedZip = useDebounce(liveZip, 500);
  const isZipSettled = Boolean(debouncedZip) && debouncedZip === liveZip;
  const currentZipKey = `${countryValue || ""}:${debouncedZip}`;
  const skipPostalLookup =
    !isZipSettled ||
    isNonPostalCountry(countryValue) ||
    placeSelectedZipRef.current === currentZipKey;
  const { data: postalMatch } = usePostalLookup(
    skipPostalLookup ? "" : debouncedZip,
    countryValue,
  );

  const [validateTick, setValidateTick] = useState(0);

  /**
   * Dispatch per-field reducer updates so sibling AddressFields (pickup + dropoff)
   * never overwrite each other's Formik state, then validate once after commit
   * even when patched values match existing values.
   */
  const applyAddressPatch = (
    patch: Record<string, string>,
    touchedPatch?: Record<string, boolean>,
  ) => {
    Object.entries(patch).forEach(([key, val]) => {
      void setFieldValue(getFieldName(key), val, false);
    });
    if (touchedPatch) {
      Object.entries(touchedPatch).forEach(([key, isTouched]) => {
        void setFieldTouched(getFieldName(key), isTouched, false);
      });
    }
    setValidateTick((n) => n + 1);
  };

  useEffect(() => {
    if (validateTick === 0) return;
    void validateForm();
  }, [validateTick, validateForm]);

  // Auto-fill empty city/state/country once per resolved postal code (never overwrites manual clears)
  useEffect(() => {
    if (!postalMatch || !isZipSettled) return;
    if (
      countryValue &&
      postalMatch.countryCode &&
      postalMatch.countryCode !== countryValue
    ) {
      return;
    }
    const lookupKey = `${countryValue || ""}:${debouncedZip}`;
    if (lastAutoAppliedZipRef.current === lookupKey) return;
    lastAutoAppliedZipRef.current = lookupKey;

    const patch: Record<string, string> = {};
    if (!countryValue && postalMatch.countryCode) {
      patch[countryKey] = postalMatch.countryCode;
    }
    if (!stateValue && postalMatch.stateCode) {
      patch[stateKey] = postalMatch.stateCode;
    }
    if (!cityValue && postalMatch.city) {
      patch[cityKey] = postalMatch.city;
    }
    if (Object.keys(patch).length > 0) {
      applyAddressPatch(patch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postalMatch, isZipSettled, debouncedZip, countryValue, prefix, countryKey, stateKey, cityKey]);

  const hasPostalSuggestionDiff = Boolean(
    isZipSettled &&
      !skipPostalLookup &&
      postalMatch &&
      debouncedZip.length >= 3 &&
      ((postalMatch.city &&
        cityValue &&
        postalMatch.city.toLowerCase() !== cityValue.trim().toLowerCase()) ||
        (postalMatch.stateCode &&
          stateValue &&
          postalMatch.stateCode.toLowerCase() !==
            stateValue.trim().toLowerCase())),
  );

  const applyPostalSuggestion = () => {
    if (!postalMatch) return;
    const patch: Record<string, string> = {};
    if (postalMatch.countryCode) {
      patch[countryKey] = postalMatch.countryCode;
    }
    if (postalMatch.stateCode) {
      patch[stateKey] = postalMatch.stateCode;
    }
    if (postalMatch.city) {
      patch[cityKey] = postalMatch.city;
    }
    if (postalMatch.zip && !isPlusCode(postalMatch.zip)) {
      patch[zipKey] = postalMatch.zip;
    }
    if (Object.keys(patch).length > 0) {
      applyAddressPatch(patch);
    }
  };

  // Handlers
  const handleCountryChange = (val: string) => {
    setSearchQuery("");
    setMissingFields([]);
    placeSelectedZipRef.current = "";
    lastAutoAppliedZipRef.current = "";
    applyAddressPatch(
      {
        [countryKey]: val,
        [stateKey]: "",
        [cityKey]: "",
        [zipKey]: "",
      },
      {
        [stateKey]: false,
        [cityKey]: false,
        [zipKey]: false,
      },
    );
  };

  const handleStateChange = (val: string) => {
    applyAddressPatch({
      [stateKey]: val,
      [cityKey]: "",
    });
  };

  const handleCityChange = (val: string) => {
    setFieldValue(getFieldName(cityKey), val);
  };

  const handlePlaceSelect = (
    details: PlaceDetails,
    suggestion?: AutocompleteSuggestion,
  ) => {
    const resolvedStreet = resolveStreetAddress(details, suggestion);
    const cleanCity =
      details.city && !isPlusCode(details.city) ? details.city.trim() : "";
    const cleanZip =
      details.zip && !isPlusCode(details.zip) ? details.zip.trim() : "";
    const cleanState = details.stateCode?.trim() || "";
    const cleanCountry = details.countryCode?.trim() || "";

    // Suppress the redundant 500ms postal lookup for the zip just returned by Place Details.
    const nextCountry = cleanCountry || countryValue || "";
    const zipKeyToken = cleanZip ? `${nextCountry}:${cleanZip}` : "";
    lastAutoAppliedZipRef.current = zipKeyToken;
    placeSelectedZipRef.current = zipKeyToken;

    const missing = getMissingAddressFields(details, resolvedStreet);
    setMissingFields(missing);

    // Keep the user's selected suggestion visible in the search input.
    setSearchQuery(suggestion?.description || details.formattedAddress || "");

    applyAddressPatch(
      {
        [countryKey]: nextCountry,
        [stateKey]: cleanState,
        [cityKey]: cleanCity,
        [zipKey]: cleanZip,
        [streetKey]: resolvedStreet,
      },
      {
        [countryKey]: Boolean(!nextCountry),
        [streetKey]:
          resolvedStreet.length > MAX_STREET_LENGTH ||
          missing.includes("street"),
        [cityKey]: missing.includes("city"),
        [stateKey]: missing.includes("state"),
        [zipKey]: missing.includes("postalCode"),
      },
    );
  };

  const stillMissingFields = missingFields.filter((field) => {
    if (field === "street") return !streetValue?.trim();
    if (field === "city") return !cityValue?.trim();
    if (field === "state") return !stateValue?.trim();
    if (field === "postalCode") {
      return !isNonPostalCountry(countryValue) && isPlaceholderPostalCode(zipValue);
    }
    return false;
  });

  const missingFieldLabels: Record<MissingAddressField, string> = {
    street: isPl ? "ulica i numer" : "street address",
    city: isPl ? "miasto" : "city",
    state: isPl ? "województwo / region" : "state / province",
    postalCode: isPl ? "kod pocztowy" : "postal code",
  };

  const postalOptional = isNonPostalCountry(countryValue);

  // Options
  const countryOptions = countries.map((c) => ({
    label: c.name,
    value: c.isoCode,
    icon: <FaGlobe className="text-brand-blue/60" />,
  }));

  const stateOptions = states.map((s) => ({
    label: s.name,
    value: s.isoCode,
    icon: <FaMapLocationDot className="text-brand-blue/60" />,
  }));

  const cityOptions = cities.map((c) => ({
    label: c.name,
    value: c.name,
    icon: <FaCity className="text-brand-blue/60" />,
  }));

  // Errors/Touched
  const getFieldError = (name: string) => {
    const bag = prefix ? errors[prefix] : errors;
    return (bag as Record<string, string | undefined> | undefined)?.[name];
  };

  const getFieldTouched = (name: string) => {
    const bag = prefix ? touched[prefix] : touched;
    return (bag as Record<string, boolean | undefined> | undefined)?.[name];
  };

  const countryError = getFieldError(countryKey);
  const countryTouched = getFieldTouched(countryKey);
  const stateError = getFieldError(stateKey);
  const stateTouched = getFieldTouched(stateKey);
  const cityError = getFieldError(cityKey);
  const cityTouched = getFieldTouched(cityKey);
  const zipError = getFieldError(zipKey);
  const zipTouched = getFieldTouched(zipKey);
  const streetError = getFieldError(streetKey);
  const streetTouched = getFieldTouched(streetKey);
  const emailError = getFieldError(emailKey);
  const emailTouched = getFieldTouched(emailKey);
  const phoneError = getFieldError(phoneKey);
  const phoneTouched = getFieldTouched(phoneKey);

  return (
    <>
      {/* Contact Fields - Only for Pickup */}
      {prefix === "pickup" && (
        <>
          <div className="md:col-span-1">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {isPl ? "Adres e-mail" : "Email Address"}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <FaEnvelope className="h-4 w-4" />
              </span>
              <Input
                name={getFieldName(emailKey)}
                value={emailValue || ""}
                onChange={(e) =>
                  setFieldValue(getFieldName(emailKey), e.target.value)
                }
                onBlur={handleBlur}
                placeholder={isPl ? "Adres e-mail" : "Email address"}
                className={cn(
                  "pl-11",
                  emailTouched && emailError ? "border-red-500" : "",
                )}
              />
            </div>
            {emailTouched && emailError && (
              <p className="text-red-500 text-xs mt-1 font-semibold">
                {emailError}
              </p>
            )}
          </div>

          <div className="md:col-span-1">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {isPl ? "Numer telefonu" : "Phone Number"}
            </label>
            <PhoneInput
              value={phoneValue || ""}
              onChange={(val: string) =>
                setFieldValue(getFieldName(phoneKey), val)
              }
              className={cn(phoneTouched && phoneError ? "border-red-500" : "")}
            />

            {phoneTouched && phoneError && (
              <p className="text-red-500 text-xs mt-1 font-semibold">
                {phoneError}
              </p>
            )}
          </div>
        </>
      )}

      {/* Quick Address Finder (Autocomplete helper — never clobbers your street line) */}
      <div className="md:col-span-2">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          {isPl ? "Znajdź adres" : "Find Address"}{" "}
          <span className="font-normal text-gray-500">
            {isPl ? "(opcjonalne wyszukiwanie)" : "(optional search)"}
          </span>
        </label>
        <div className="relative">
          <LocationAutocomplete
            value={searchQuery}
            onChange={setSearchQuery}
            onPlaceSelect={handlePlaceSelect}
            placeholder={
              isPl
                ? "Wpisz pełny adres lub kod pocztowy, aby uzupełnić pola poniżej"
                : "Search by full address or postal code to auto-fill fields below"
            }
          />
        </div>
        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
          <FaMagnifyingGlass className="h-3 w-3 shrink-0" />
          {isPl
            ? "Podpowiedzi automatycznie uzupełniają kraj, województwo, miasto i kod pocztowy. Zawsze możesz wpisać dokładny adres ulicy poniżej."
            : "Suggestions fill country, state, city, and postal code automatically. You can always type or edit your exact street line below."}
        </p>
        {stillMissingFields.length > 0 && (
          <p
            role="status"
            className="mt-2 rounded-lg bg-warning-bg px-3 py-2 text-xs font-medium text-warning-fg"
          >
            {isPl
              ? `Google nie zwrócił wszystkich danych (${stillMissingFields.map((f) => missingFieldLabels[f]).join(", ")}). Uzupełnij je poniżej.`
              : `Google didn't return all details (${stillMissingFields.map((f) => missingFieldLabels[f]).join(", ")}). Please fill them in below.`}
          </p>
        )}
      </div>

      {/* Street Address - Plain directly editable input */}
      <div className="md:col-span-2">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {isPl ? "Ulica i numer" : "Street Address"}
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <FaMapPin className="h-4 w-4" />
          </span>
          <Input
            name={getFieldName(streetKey)}
            value={streetValue || ""}
            onChange={(e) =>
              setFieldValue(getFieldName(streetKey), e.target.value)
            }
            onBlur={handleBlur}
            placeholder={
              isPl
                ? "Nazwa ulicy oraz numer domu/lokalu"
                : "House/building number and street name"
            }
            className={cn(
              "pl-11",
              streetTouched && streetError ? "border-red-500" : "",
            )}
          />
        </div>
        {streetTouched && streetError && (
          <p className="text-red-500 text-xs mt-1 font-semibold">{streetError}</p>
        )}
      </div>

      {/* Country - Searchable Dropdown */}
      <div className="md:col-span-1">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {isPl ? "Kraj" : "Country"}
        </label>
        <Select
          options={countryOptions}
          value={countryValue || ""}
          onChange={handleCountryChange}
          placeholder={isPl ? "Kraj" : "Country"}
          className={countryTouched && countryError ? "border-red-500" : ""}
          searchable
        />
        {countryTouched && countryError && (
          <p className="text-red-500 text-xs mt-1 font-semibold">
            {countryError}
          </p>
        )}
      </div>

      {/* State/Province - Searchable Dropdown */}
      <div className="md:col-span-1">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {isPl ? "Województwo / Region" : "State / Province"}
        </label>
        <Select
          options={stateOptions}
          value={stateValue || ""}
          onChange={handleStateChange}
          placeholder={isPl ? "Województwo lub region" : "State or province"}
          className={stateTouched && stateError ? "border-red-500" : ""}
          disabled={!countryValue}
          searchable
          allowCustom
        />
        {stateTouched && stateError && (
          <p className="text-red-500 text-xs mt-1 font-semibold">
            {stateError}
          </p>
        )}
      </div>

      {/* City - Searchable Dropdown */}
      <div className="md:col-span-1">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {isPl ? "Miasto" : "City"}
        </label>
        <Select
          options={cityOptions}
          value={cityValue || ""}
          onChange={handleCityChange}
          placeholder={isPl ? "Miasto" : "City"}
          className={cityTouched && cityError ? "border-red-500" : ""}
          disabled={!countryValue}
          searchable
          allowCustom
        />
        {cityTouched && cityError && (
          <p className="text-red-500 text-xs mt-1 font-semibold">{cityError}</p>
        )}
      </div>

      {/* Postal Code */}
      <div className="md:col-span-1">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {isPl ? "Kod pocztowy" : "Postal Code"}
          {postalOptional && (
            <span className="ml-1 font-normal text-gray-500">
              {isPl ? "(opcjonalny)" : "(optional)"}
            </span>
          )}
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <FaCity className="h-4 w-4" />
          </span>
          <Input
            name={getFieldName(zipKey)}
            value={zipValue || ""}
            onChange={(e) => {
              placeSelectedZipRef.current = "";
              setFieldValue(getFieldName(zipKey), e.target.value);
            }}
            onBlur={handleBlur}
            placeholder={isPl ? "Kod pocztowy" : "Postal code"}
            className={cn(
              "pl-11",
              zipTouched && zipError ? "border-red-500" : "",
            )}
          />
        </div>
        {zipTouched && zipError && (
          <p className="text-red-500 text-xs mt-1 font-semibold">{zipError}</p>
        )}
        {hasPostalSuggestionDiff && postalMatch && (
          <button
            type="button"
            onClick={applyPostalSuggestion}
            className="mt-1.5 text-xs text-brand-blue font-semibold hover:underline text-left"
          >
            {isPl ? "Kod pocztowy pasuje do " : "Postal code matches "}
            {[postalMatch.city, postalMatch.stateCode, postalMatch.countryCode]
              .filter(Boolean)
              .join(", ")}{" "}
            {isPl ? "— Zastosuj" : "— Apply"}
          </button>
        )}
      </div>
    </>
  );
};

export default AddressFields;
