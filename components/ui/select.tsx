"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "framer-motion";
import { foldForSearch, matchesSearch } from "@/utils/search-text";
import { fieldClasses, fieldErrorClasses } from "@/components/ui/input";

/**
 * Merges Tailwind class names safely.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Single selectable option for the Select component.
 */
export interface SelectOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

/**
 * Props for the Momentum Select component.
 */
export interface SelectProps {
  value?: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  searchable?: boolean;
  allowCustom?: boolean;
  ariaLabel?: string;
}

/**
 * Accessible custom select with optional accent-insensitive search and
 * Momentum double-border trigger styling.
 */
export const Select: React.FC<SelectProps> = ({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  className,
  label,
  error,
  disabled,
  searchable = false,
  allowCustom = false,
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, searchable]);

  const closeMenu = () => {
    setIsOpen(false);
    setSearchTerm("");
  };

  const filteredOptions = options.filter((option) =>
    matchesSearch(option.label, searchTerm),
  );

  return (
    <div className="w-full relative" ref={containerRef}>
      {label && (
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {label}
        </label>
      )}
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={() => {
          if (disabled) return;
          if (isOpen) closeMenu();
          else setIsOpen(true);
        }}
        className={cn(
          fieldClasses,
          "items-center justify-between gap-2 px-3 text-left cursor-pointer",
          error && fieldErrorClasses,
          isOpen &&
            !error &&
            "shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_6px_var(--color-field-ring-focus,#3b82d6)]",
          className,
        )}
      >
        <div className="flex items-center gap-2 overflow-hidden min-w-0">
          {selectedOption?.icon && (
            <span className="text-lg shrink-0">{selectedOption.icon}</span>
          )}
          <span
            className={cn(
              "truncate",
              !selectedOption && !value && "text-gray-400",
            )}
          >
            {selectedOption ? selectedOption.label : value || placeholder}
          </span>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-gray-500 transition-transform duration-200 shrink-0",
            isOpen && "rotate-180",
          )}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            role="listbox"
            className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl border border-gray-200 shadow-xl z-50 max-h-60 overflow-hidden flex flex-col"
          >
            {searchable && (
              <div className="p-2 border-b border-gray-100 bg-gray-50 sticky top-0 z-10">
                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-3.5 w-3.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none bg-white"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            )}

            <div className="p-1 overflow-y-auto custom-scrollbar">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <div
                    key={option.value}
                    role="option"
                    aria-selected={value === option.value}
                    onClick={() => {
                      onChange(option.value);
                      closeMenu();
                    }}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg cursor-pointer transition-colors",
                      value === option.value
                        ? "bg-brand-blue-tint text-brand-blue font-semibold"
                        : "hover:bg-gray-50 text-gray-700",
                    )}
                  >
                    {option.icon && (
                      <span className="text-lg text-gray-500 shrink-0">
                        {option.icon}
                      </span>
                    )}
                    <span className="truncate">{option.label}</span>
                  </div>
                ))
              ) : !allowCustom ? (
                <div className="px-3 py-8 text-center text-sm text-gray-500">
                  No options found
                </div>
              ) : null}
              {allowCustom &&
                searchTerm.trim() !== "" &&
                !options.some(
                  (opt) =>
                    foldForSearch(opt.label) === foldForSearch(searchTerm),
                ) && (
                  <div
                    role="option"
                    aria-selected={false}
                    onClick={() => {
                      onChange(searchTerm.trim());
                      closeMenu();
                    }}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg cursor-pointer transition-colors hover:bg-gray-50 text-gray-700"
                  >
                    <span className="truncate">
                      Use &quot;{searchTerm.trim()}&quot;
                    </span>
                  </div>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * Subcomponent exports for compound component pattern compatibility.
 */
export interface SelectTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const SelectTrigger = React.forwardRef<
  HTMLDivElement,
  SelectTriggerProps
>(({ children, className }, ref) => (
  <div ref={ref} className={className}>
    {children}
  </div>
));
SelectTrigger.displayName = "SelectTrigger";

export interface SelectContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const SelectContent = React.forwardRef<
  HTMLDivElement,
  SelectContentProps
>(({ children, className }, ref) => (
  <div ref={ref} className={className}>
    {children}
  </div>
));
SelectContent.displayName = "SelectContent";

export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  children: React.ReactNode;
}

export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  ({ value, children, ...props }, ref) => (
    <div ref={ref} data-value={value} {...props}>
      {children}
    </div>
  ),
);
SelectItem.displayName = "SelectItem";

export interface SelectValueProps {
  placeholder?: string;
  children?: React.ReactNode;
}

export const SelectValue: React.FC<SelectValueProps> = ({
  placeholder,
  children,
}) => <span>{children || placeholder}</span>;
