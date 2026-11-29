"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/utils/cn";

/**
 * Props for the Momentum PasswordInput component.
 */
export type PasswordInputProps = Omit<InputProps, "type">;

/**
 * Password input with an accessible visibility toggle and double-border styling.
 */
const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, error, wrapperClassName, id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const generatedId = React.useId();
    const inputId = id ?? (label || error ? generatedId : undefined);
    const errorId = error && inputId ? `${inputId}-error` : undefined;

    const toggleVisibility = () => {
      setShowPassword((prev) => !prev);
    };

    return (
      <div className={cn("w-full", wrapperClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <Input
            id={inputId}
            type={showPassword ? "text" : "password"}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={errorId ?? props["aria-describedby"]}
            className={cn(
              "pr-12",
              error &&
                "border-[var(--color-danger,#dc2626)] shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-danger-tint,#fee2e2)] focus-visible:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_6px_var(--color-danger,#dc2626)]",
              className,
            )}
            ref={ref}
            {...props}
          />
          <button
            type="button"
            onClick={toggleVisibility}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-1 top-1 bottom-1 w-10 inline-flex items-center justify-center rounded-lg text-brand-blue hover:bg-gray-100 transition-colors focus-visible:outline-2 focus-visible:outline-brand-blue"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Eye className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
        {error && (
          <p id={errorId} role="alert" className="mt-2 text-xs font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
export default PasswordInput;
