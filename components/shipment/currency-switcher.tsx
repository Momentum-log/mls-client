"use client";

import React from "react";
import { SupportedCurrency } from "@/types/country";
import { usePaymentGateways } from "@/hooks/payments/use-payment-gateways";
import { getCurrencySymbol } from "@/utils/currency-formatter";

interface CurrencySwitcherProps {
  currency: SupportedCurrency;
  onChange: (currency: SupportedCurrency) => void;
  disabled?: boolean;
}

/** Display order: EUR first, as before, then PLN, then NGN when offered. */
const ORDER: SupportedCurrency[] = ["EUR", "PLN", "NGN"];

/**
 * CurrencySwitcher renders a minimalist, flat toggle switch for EUR and PLN,
 * plus NGN while the server reports Paystack available.
 * It is designed to be placed in the header of the Service Selection card.
 */
export default function CurrencySwitcher({
  currency,
  onChange,
  disabled,
}: CurrencySwitcherProps) {
  const { offeredCurrencies } = usePaymentGateways();
  const options = ORDER.filter((code) => offeredCurrencies.includes(code));

  return (
    <div className="flex items-center bg-gray-100 rounded-full p-1 border border-gray-200">
      {options.map((code) => (
        <button
          key={code}
          type="button"
          disabled={disabled}
          onClick={() => onChange(code)}
          aria-pressed={currency === code}
          className={`px-3 py-1 rounded-full text-xs font-black tracking-wider transition-all select-none cursor-pointer ${
            currency === code
              ? "bg-brand-blue text-white shadow-sm"
              : "text-gray-500 hover:text-gray-900"
          } disabled:opacity-50 disabled:pointer-events-none`}
        >
          {code} ({getCurrencySymbol(code)})
        </button>
      ))}
    </div>
  );
}
