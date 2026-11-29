import { cva, type VariantProps } from "class-variance-authority";
import React from "react";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-satoshi font-bold transition-all duration-200 focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-gray-200 text-gray-900 hover:bg-gray-300 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2",
        primary:
          "bg-brand-blue text-white hover:bg-brand-blue-dark active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
        secondary:
          "bg-brand-yellow text-foreground hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2",
        outline:
          "bg-white border-2 border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
        ghost:
          "bg-transparent text-foreground hover:bg-brand-blue-tint hover:text-brand-blue active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
        danger:
          "bg-danger text-white hover:bg-danger-fg active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2",
      },
      size: {
        sm: "min-h-[36px] px-4 py-1.5 text-sm [&>svg]:w-4 [&>svg]:h-4",
        md: "min-h-[44px] px-5 py-2.5 text-[15px] leading-5 [&>svg]:w-[18px] [&>svg]:h-[18px]",
        lg: "min-h-[48px] px-7 py-3 text-base leading-6 [&>svg]:w-[18px] [&>svg]:h-[18px]",
      },
      rounded: {
        ios: "rounded-xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      rounded: "ios",
    },
  },
);

/**
 * Props for the Momentum Button component.
 */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Shows a loading spinner and disables interaction. */
  isLoading?: boolean;
  /** Optional icon rendered before the label (18px default, 16px on size="sm"). */
  iconLeft?: React.ReactNode;
  /** Optional icon rendered after the label (e.g. arrow on Next / Continue). */
  iconRight?: React.ReactNode;
}

/**
 * Primary interactive button component with leading/trailing icon slots.
 */
const Button: React.FC<ButtonProps> = ({
  className,
  variant,
  size,
  rounded,
  isLoading,
  iconLeft,
  iconRight,
  children,
  ...props
}) => {
  const iconSizeClass =
    size === "sm"
      ? "inline-flex shrink-0 [&>svg]:w-4 [&>svg]:h-4"
      : "inline-flex shrink-0 [&>svg]:w-[18px] [&>svg]:h-[18px]";

  return (
    <button
      className={cn(buttonVariants({ variant, size, rounded }), className)}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>Please wait...</span>
        </span>
      ) : (
        <>
          {iconLeft && (
            <span className={iconSizeClass} aria-hidden="true">
              {iconLeft}
            </span>
          )}
          {children}
          {iconRight && (
            <span className={iconSizeClass} aria-hidden="true">
              {iconRight}
            </span>
          )}
        </>
      )}
    </button>
  );
};

export { Button, buttonVariants };
export default Button;
