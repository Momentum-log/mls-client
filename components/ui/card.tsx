import React from "react";
import { cn } from "@/utils/cn";

/**
 * Props for the Momentum Card container component.
 */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Optional card heading rendered in the standard header bar. */
  heading?: string;
  /** Optional subtitle under the heading. */
  description?: string;
  /** Optional 22px brand-blue icon placed before the heading (DESIGN-HANDOFF §2.3). */
  icon?: React.ReactNode;
  /** Optional right-aligned header slot (button, badge, link). */
  action?: React.ReactNode;
}

/**
 * Flat, minimalist surface card container with an optional icon-led header.
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    { className, heading, description, icon, action, children, ...props },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn(
        "bg-white border border-gray-200 rounded-2xl shadow-sm",
        className,
      )}
      {...props}
    >
      {heading && (
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="flex items-start gap-2.5 min-w-0">
            {icon && (
              <span
                className="inline-flex shrink-0 text-brand-blue mt-0.5 [&>svg]:w-[22px] [&>svg]:h-[22px]"
                aria-hidden="true"
              >
                {icon}
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-sans text-lg font-bold leading-6 text-gray-900">
                {heading}
              </h2>
              {description && (
                <p className="mt-1 text-sm text-gray-600">{description}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  ),
);

Card.displayName = "Card";

export default Card;
