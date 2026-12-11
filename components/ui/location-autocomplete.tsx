"use client";

import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import {
  useAutocomplete,
  usePlaceDetails,
} from "@/hooks/location/use-google-places";
import { useDebounce } from "@/hooks/use-debounce";
import { v4 as uuidv4 } from "uuid";
import { AutocompleteSuggestion, PlaceDetails } from "@/types/location";
import { FaMapPin, FaRoad } from "react-icons/fa6";
import { cn } from "@/utils/cn";

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect: (
    details: PlaceDetails,
    suggestion?: AutocompleteSuggestion,
  ) => void;
  onPendingSelect?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  country?: string;
  placeholder?: string;
  className?: string;
  label?: string;
  error?: string;
  touched?: boolean;
}

export const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  value,
  onChange,
  onPlaceSelect,
  onPendingSelect,
  onLoadingChange,
  country,
  placeholder = "Enter street address",
  className,
  label,
  error,
  touched,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [sessionToken, setSessionToken] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const debouncedInput = useDebounce(inputValue, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate session token on mount or when a selection is made
  useEffect(() => {
    if (!sessionToken) {
      setSessionToken(uuidv4());
    }
  }, [sessionToken]);

  // Sync internal state with external value (e.g. for Formik)
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const onPlaceSelectRef = useRef(onPlaceSelect);
  useEffect(() => {
    onPlaceSelectRef.current = onPlaceSelect;
  }, [onPlaceSelect]);

  const onPendingSelectRef = useRef(onPendingSelect);
  useEffect(() => {
    onPendingSelectRef.current = onPendingSelect;
  }, [onPendingSelect]);

  const onLoadingChangeRef = useRef(onLoadingChange);
  useEffect(() => {
    onLoadingChangeRef.current = onLoadingChange;
  }, [onLoadingChange]);

  // Only fetch autocomplete suggestions while the dropdown is open to avoid
  // extra billable Places requests right after selecting an address.
  const { data: suggestions = [], isLoading } = useAutocomplete(
    showSuggestions ? debouncedInput : "",
    sessionToken,
    country,
  );

  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [selectionAttempt, setSelectionAttempt] = useState(0);
  const selectedSuggestionRef = useRef<AutocompleteSuggestion | null>(null);
  const {
    data: placeDetails,
    isFetching: isFetchingDetails,
    isError: isDetailsError,
  } = usePlaceDetails(selectedPlaceId, sessionToken, selectionAttempt);

  const isResolvingDetails = Boolean(selectedPlaceId) && isFetchingDetails;

  useEffect(() => {
    onLoadingChangeRef.current?.(isResolvingDetails);
  }, [isResolvingDetails]);

  useEffect(() => {
    if (placeDetails && selectedPlaceId) {
      const suggestion = selectedSuggestionRef.current ?? undefined;
      selectedSuggestionRef.current = null;
      setDetailsError(null);
      onPlaceSelectRef.current(placeDetails, suggestion);
      setSelectedPlaceId(null);
      setShowSuggestions(false);
      setSessionToken(uuidv4()); // Refresh token for next session
    }
  }, [placeDetails, selectedPlaceId]);

  // Release selectedPlaceId on error so clicking the same suggestion retries cleanly,
  // and restore displayed text to parent value when parent did not invalidate it.
  useEffect(() => {
    if (isDetailsError && !isFetchingDetails && selectedPlaceId) {
      selectedSuggestionRef.current = null;
      setSelectedPlaceId(null);
      if (!onPendingSelectRef.current) {
        setInputValue(value);
      }
      setDetailsError("Could not load address details. Please select a suggestion again.");
    }
  }, [isDetailsError, isFetchingDetails, selectedPlaceId, value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    selectedSuggestionRef.current = null;
    setSelectedPlaceId(null);
    setDetailsError(null);
    setInputValue(newVal);
    onChange(newVal);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (suggestion: AutocompleteSuggestion) => {
    setShowSuggestions(false);
    setDetailsError(null);
    onPendingSelectRef.current?.();
    selectedSuggestionRef.current = suggestion;
    setInputValue(suggestion.description);
    setSelectionAttempt((n) => n + 1);
    setSelectedPlaceId(suggestion.placeId);
  };

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayError = (touched && error) || detailsError;

  return (
    <div className={cn("relative w-full", className)} ref={containerRef}>
      {label && (
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <FaRoad className="h-4 w-4" />
        </span>
        <Input
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className={cn(
            "pl-11",
            isResolvingDetails ? "pr-9" : "",
            displayError ? "border-red-500" : "",
          )}
        />
        {isResolvingDetails && (
          <span
            aria-label="Loading address details"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin rounded-full border-2 border-brand-blue border-t-transparent"
          />
        )}
      </div>

      {showSuggestions && inputValue.length > 2 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-sm text-gray-500 text-center">
              Loading suggestions...
            </div>
          ) : suggestions.length > 0 ? (
            <ul className="py-2">
              {suggestions.map((suggestion) => (
                <li
                  key={suggestion.placeId}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                >
                  <div className="flex items-start gap-3">
                    <FaMapPin className="h-4 w-4 text-brand-blue/60 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-gray-900 leading-tight">
                        {suggestion.mainText}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {suggestion.secondaryText}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-sm text-gray-500 text-center">
              No results found
            </div>
          )}
        </div>
      )}

      {displayError && (
        <p className="text-red-500 text-xs mt-1 font-semibold">{displayError}</p>
      )}
    </div>
  );
};
