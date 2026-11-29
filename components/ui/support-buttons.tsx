"use client";

import React from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { cn } from "@/utils/cn";

export const SUPPORT_EMAIL = "info@momentumlogservices.com";
export const SUPPORT_WHATSAPP_DIGITS = "48579306288";
export const SUPPORT_PHONE_DISPLAY = "+48 579 306 288";
export const SUPPORT_PHONE_E164 = "+48579306288";

export type SupportChannel = "whatsapp" | "email" | "call";

/**
 * Props for the Momentum SupportButtons component.
 */
export interface SupportButtonsProps {
  /** Optional tracking number pre-filled into WhatsApp and Email messages. */
  trackingNumber?: string | null;
  /** Channels to display, in order. Defaults to WhatsApp, Email, Call. */
  channels?: SupportChannel[];
  /** Layout style: horizontal row/grid, compact sidebar buttons, or stacked list with details. */
  variant?: "grid" | "compact" | "stacked";
  className?: string;
}

/**
 * Reusable Momentum support contact buttons (WhatsApp, Email, Call).
 * Always renders an icon plus a word label (DESIGN-HANDOFF §2.3).
 */
export const SupportButtons: React.FC<SupportButtonsProps> = ({
  trackingNumber,
  channels = ["whatsapp", "email", "call"],
  variant = "grid",
  className,
}) => {
  const subject = trackingNumber
    ? `Shipment ${trackingNumber}`
    : "Momentum Logistics support";
  const message = trackingNumber
    ? `Hello Momentum, I need help with shipment ${trackingNumber}.`
    : "Hello Momentum, I need help with my shipment.";

  const channelConfig: Record<
    SupportChannel,
    {
      label: string;
      detail: string;
      href: string;
      icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
      external: boolean;
      primary?: boolean;
    }
  > = {
    whatsapp: {
      label: "WhatsApp",
      detail: SUPPORT_PHONE_DISPLAY,
      href: `https://wa.me/${SUPPORT_WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`,
      icon: MessageCircle,
      external: true,
      primary: true,
    },
    email: {
      label: "Email",
      detail: SUPPORT_EMAIL,
      href: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\n`)}`,
      icon: Mail,
      external: false,
    },
    call: {
      label: "Call",
      detail: SUPPORT_PHONE_DISPLAY,
      href: `tel:${SUPPORT_PHONE_E164}`,
      icon: Phone,
      external: false,
    },
  };

  if (variant === "stacked") {
    return (
      <ul className={cn("space-y-2.5", className)}>
        {channels.map((key) => {
          const item = channelConfig[key];
          const Icon = item.icon;
          return (
            <li key={key}>
              <a
                href={item.href}
                {...(item.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="flex items-center gap-3 w-full min-h-[44px] px-4 py-3 bg-white border border-gray-200 text-brand-blue rounded-xl hover:bg-brand-blue hover:text-white hover:border-brand-blue transition-colors group"
              >
                <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                <span className="flex flex-col min-w-0">
                  <span className="font-bold text-sm leading-5">{item.label}</span>
                  <span className="text-xs text-gray-500 group-hover:text-white/80 truncate">
                    {item.detail}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    );
  }

  if (variant === "compact") {
    return (
      <div className={cn("grid grid-cols-2 gap-2", className)}>
        {channels.map((key) => {
          const item = channelConfig[key];
          const Icon = item.icon;
          return (
            <a
              key={key}
              href={item.href}
              {...(item.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-brand-blue hover:bg-brand-blue-tint transition-colors"
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-2",
        channels.length === 2 ? "grid-cols-2" : "grid-cols-3",
        className,
      )}
    >
      {channels.map((key) => {
        const item = channelConfig[key];
        const Icon = item.icon;
        return (
          <a
            key={key}
            href={item.href}
            {...(item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl text-[13px] font-bold transition-colors",
              item.primary
                ? "bg-brand-blue text-white hover:bg-brand-yellow hover:text-foreground hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)]"
                : "bg-white border border-gray-200 text-brand-blue hover:bg-brand-blue-tint",
            )}
          >
            <Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{item.label}</span>
          </a>
        );
      })}
    </div>
  );
};

export default SupportButtons;
