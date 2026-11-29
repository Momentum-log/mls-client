"use client";

import React from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import "@/components/ui/phone-input.css";
import { cn } from "@/utils/cn";

/**
 * Props for the Momentum Universal PhoneInput component.
 */
export interface UniversalPhoneInputProps {
  value: string;
  onChange: (value: string, country: string) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  touched?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Id for the inner input, so an outside `<label htmlFor>` can name it. */
  id?: string;
}

/**
 * Universal PhoneInput component with country code dropdown and flags.
 * Uses the Momentum double-border field styling and CSS token variables.
 */
export const PhoneInputComponent: React.FC<UniversalPhoneInputProps> = ({
  value,
  onChange,
  onBlur,
  error,
  touched,
  label,
  placeholder = "Phone with country code",
  className,
  disabled = false,
  id,
}) => {
  const hasError = Boolean(touched && error);

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-gray-700 mb-2"
        >
          {label}
        </label>
      )}
      <div className={cn("relative", hasError && "mls-phone-error")}>
        <PhoneInput
          country={"pl"}
          value={value}
          onChange={(phone, countryData) =>
            onChange(
              phone,
              "countryCode" in countryData
                ? countryData.countryCode.toUpperCase()
                : "",
            )
          }
          onBlur={onBlur}
          disabled={disabled}
          placeholder={placeholder}
          enableSearch={true}
          searchPlaceholder="Search country..."
          jumpCursorToEnd={true}
          inputClass={cn(
            "mls-phone-input !w-full !h-12 !pl-14 !pr-4 !rounded-xl !bg-white !text-sm !font-normal !text-foreground !transition-shadow !duration-200",
            hasError && "mls-phone-input--error",
            disabled && "!opacity-50 !cursor-not-allowed",
          )}
          buttonClass={cn(
            "!h-[44px] !bg-transparent !border-none !rounded-l-xl !pl-2 !transition-all !duration-200",
            disabled && "!cursor-not-allowed",
          )}
          dropdownClass="!rounded-xl !border-gray-200 !shadow-xl !mt-2 !bg-white !overflow-y-auto"
          searchClass="!block"
          containerClass="!w-full"
          inputProps={{
            id,
            name: "phone",
            autoFocus: false,
            "aria-invalid": hasError || undefined,
          }}
        />
      </div>
      {hasError && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

export default PhoneInputComponent;
