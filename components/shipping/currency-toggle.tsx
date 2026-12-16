"use client";

import React, { FC } from "react";
import { cn } from "@/utils/cn";
import { useCountryStore } from "@/store/country-store";
import { usePaymentGateways } from "@/hooks/payments/use-payment-gateways";

interface CurrencyToggleProps {
  label?: string;
  className?: string;
}

/**
 * PLN / EUR (/ NGN while Paystack is on) switch. It writes the shared country
 * store, so the top region switcher and every price list on the page change
 * together, instantly: quotes already carry every offered currency.
 */
const CurrencyToggle: FC<CurrencyToggleProps> = ({ label = "Currency", className }) => {
  const { currency, setCurrency } = useCountryStore();
  const { offeredCurrencies: CURRENCIES } = usePaymentGateways();
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex rounded-full bg-gray-100 p-[3px]", className)}
    >
      {CURRENCIES.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setCurrency(code)}
          aria-pressed={code === currency}
          className={cn(
            "h-8 min-w-[52px] rounded-full px-3 text-[13px] font-bold",
            code === currency ? "bg-white text-brand-blue" : "text-gray-600",
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
};

export default CurrencyToggle;
