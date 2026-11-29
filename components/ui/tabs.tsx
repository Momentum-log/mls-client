"use client";

import React from "react";
import { cn } from "@/utils/cn";

/**
 * Single tab definition for the Momentum Tabs component.
 */
export interface TabItem<T extends string = string> {
  value: T;
  label: string;
  /** Optional leading icon (16-18px). */
  icon?: React.ReactNode;
  /** Optional numeric count pill. */
  count?: number;
  /** Optional yellow attention dot (e.g. Account › Addresses when address is missing). */
  dot?: boolean;
}

/**
 * Props for the Momentum Tabs component.
 */
export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Visual presentation: pill chips (default) or underline bar. */
  variant?: "pills" | "underline";
  ariaLabel?: string;
  className?: string;
}

/**
 * Accessible tab strip with leading icon slots, optional counts, and attention dots.
 */
export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  variant = "pills",
  ariaLabel = "Tabs",
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        variant === "pills"
          ? "inline-flex flex-wrap items-center gap-2"
          : "flex items-center gap-1 border-b border-gray-200 overflow-x-auto",
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex items-center gap-2 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap min-h-[40px]",
              variant === "pills"
                ? cn(
                    "px-3.5 py-2 rounded-xl border",
                    isActive
                      ? "bg-brand-blue text-white border-brand-blue"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-900",
                  )
                : cn(
                    "px-4 py-2.5 border-b-2 -mb-px",
                    isActive
                      ? "border-brand-blue text-brand-blue"
                      : "border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300",
                  ),
            )}
          >
            {item.icon && (
              <span
                className="inline-flex shrink-0 [&>svg]:w-4 [&>svg]:h-4"
                aria-hidden="true"
              >
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold",
                  isActive && variant === "pills"
                    ? "bg-white/20 text-white"
                    : "bg-gray-100 text-gray-700",
                )}
              >
                {item.count}
              </span>
            )}
            {item.dot && (
              <span
                className="w-2 h-2 rounded-full bg-brand-yellow shrink-0"
                aria-label="Action needed"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
