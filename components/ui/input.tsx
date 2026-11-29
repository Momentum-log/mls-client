import * as React from "react";
import { cn } from "@/utils/cn";

/**
 * Shared double-border field classes matching DESIGN-HANDOFF §2.2.
 * Reused by inputs, selects, textareas, search boxes, and code-digit inputs.
 */
export const fieldClasses =
  "flex h-12 w-full rounded-xl border-2 border-[var(--color-field-ring,#a9cbec)] bg-white px-4 py-3 text-sm text-foreground placeholder:text-gray-400 shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-field-ring,#a9cbec)] focus-visible:outline-none focus-visible:border-brand-blue focus-visible:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_6px_var(--color-field-ring-focus,#3b82d6)] focus-within:border-brand-blue focus-within:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_6px_var(--color-field-ring-focus,#3b82d6)] disabled:cursor-not-allowed disabled:opacity-50 transition-[border-color,box-shadow] duration-200";

/**
 * Error-state modifier for double-border fields (DESIGN-HANDOFF §2.2).
 */
export const fieldErrorClasses =
  "border-[var(--color-danger,#dc2626)] focus-visible:border-[var(--color-danger,#dc2626)] focus-within:border-[var(--color-danger,#dc2626)] shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-danger-tint,#fee2e2)] focus-visible:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_6px_var(--color-danger,#dc2626)] focus-within:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_6px_var(--color-danger,#dc2626)]";

/**
 * Returns double-border field classes with optional error styling.
 *
 * @param hasError - Whether the field is currently in an invalid state
 * @param extra - Optional extra class names to merge
 * @returns Combined Tailwind class string
 */
export function getFieldClasses(hasError?: boolean, extra?: string): string {
  return cn(fieldClasses, hasError && fieldErrorClasses, extra);
}

/**
 * Props for the Momentum Input component.
 */
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Optional field label rendered above the input and linked by id. */
  label?: string;
  /** Optional validation error message rendered below the input. */
  error?: string;
  /** Class names applied to the wrapper when a `label` or `error` is present. */
  wrapperClassName?: string;
}

/**
 * Standard text input with the Momentum double-border treatment.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, type, label, error, wrapperClassName, id, ...props },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? (label || error ? generatedId : undefined);
    const errorId = error && inputId ? `${inputId}-error` : undefined;

    const input = (
      <input
        type={type}
        id={inputId}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={errorId ?? props["aria-describedby"]}
        className={cn(
          fieldClasses,
          "file:border-0 file:bg-transparent file:text-sm file:font-medium",
          error && fieldErrorClasses,
          className,
        )}
        ref={ref}
        {...props}
      />
    );

    if (!label && !error) return input;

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
        {input}
        {error && (
          <p id={errorId} role="alert" className="mt-2 text-xs font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
