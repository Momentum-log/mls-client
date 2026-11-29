"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";

export type ModalIntent = "info" | "warning" | "danger";

/**
 * Props for the Momentum Modal dialog component.
 */
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** Optional subtitle rendered directly beneath the title. */
  description?: string;
  /** Optional 24px icon rendered inside a 48px tinted intent chip above the title (DESIGN-HANDOFF §2.3). */
  icon?: React.ReactNode;
  /** Tints the optional icon chip (blue info, amber warning, red destructive). Defaults to "info". */
  intent?: ModalIntent;
  children: React.ReactNode;
  disableBackdropDismiss?: boolean;
  /** Optional width override (defaults to `max-w-md`). */
  maxWidthClassName?: string;
}

const INTENT_CHIP_CLASSES: Record<ModalIntent, string> = {
  info: "bg-brand-blue-tint text-brand-blue",
  warning: "bg-warning-bg text-warning-fg",
  danger: "bg-danger-bg text-danger-fg",
};

/**
 * Accessible portal-backed dialog following Modals.dc.html and DESIGN-HANDOFF §2.3.
 */
const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  icon,
  intent = "info",
  children,
  disableBackdropDismiss = false,
  maxWidthClassName = "max-w-md",
}) => {
  const titleId = React.useId();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || disableBackdropDismiss) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, disableBackdropDismiss, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-xs transition-opacity"
        onClick={!disableBackdropDismiss ? onClose : undefined}
      />

      {/* Modal Content */}
      <div
        className={cn(
          "relative bg-white rounded-3xl shadow-2xl w-full overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col",
          maxWidthClassName,
        )}
      >
        <div className="p-7 pb-0 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-3 min-w-0">
            {icon && (
              <span
                className={cn(
                  "w-12 h-12 rounded-[14px] inline-flex items-center justify-center shrink-0 [&>svg]:w-6 [&>svg]:h-6",
                  INTENT_CHIP_CLASSES[intent],
                )}
                aria-hidden="true"
              >
                {icon}
              </span>
            )}
            <div className="space-y-1">
              <h3
                id={titleId}
                className="font-sans text-xl font-bold leading-7 text-gray-900 tracking-tight"
              >
                {title}
              </h3>
              {description && (
                <p className="text-[15px] leading-[22px] text-gray-600">
                  {description}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="p-7 pt-4 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body,
  );
};

export { Modal };
export default Modal;
