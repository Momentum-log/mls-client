"use client";

import React, { useEffect } from "react";
import { Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Toast, useToast } from "@/hooks/use-toast";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const toastVariants = {
  initial: { opacity: 0, y: -16, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -16, scale: 0.96, transition: { duration: 0.18 } },
};

function ToastIcon({ type }: { type?: Toast["type"] }) {
  switch (type) {
    case "success":
      return (
        <span className="w-7 h-7 rounded-full bg-success-fg text-white inline-flex items-center justify-center shrink-0">
          <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
        </span>
      );
    case "warning":
      return (
        <span
          aria-hidden="true"
          className="w-7 h-7 rounded-full bg-brand-yellow text-foreground inline-flex items-center justify-center text-sm font-extrabold shrink-0"
        >
          !
        </span>
      );
    case "error":
      return (
        <span className="w-7 h-7 rounded-full bg-danger text-white inline-flex items-center justify-center shrink-0">
          <X className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
        </span>
      );
    case "info":
    default:
      return (
        <span
          aria-hidden="true"
          className="w-7 h-7 rounded-full bg-info text-white inline-flex items-center justify-center text-sm font-extrabold shrink-0"
        >
          i
        </span>
      );
  }
}

interface ToastItemProps {
  toast: Toast;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast }) => {
  const removeToast = useToast((state) => state.removeToast);
  const [isPaused, setIsPaused] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout | undefined>(undefined);
  const startTimeRef = React.useRef<number>(0);
  const initialDuration =
    toast.duration || Math.max(5000, (toast.message?.length || 0) * 50);
  const remainingTimeRef = React.useRef<number>(initialDuration);

  useEffect(() => {
    if (isPaused) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      return;
    }

    startTimeRef.current = Date.now();
    timeoutRef.current = setTimeout(() => {
      removeToast(toast.id);
    }, remainingTimeRef.current);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isPaused, removeToast, toast.id]);

  const handleMouseEnter = () => {
    setIsPaused(true);
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
  };

  return (
    <motion.div
      role={toast.type === "error" ? "alert" : "status"}
      variants={toastVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      layout
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-sm flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white border border-gray-200 shadow-xl text-foreground"
    >
      <ToastIcon type={toast.type} />

      <div className="flex-1 min-w-0">
        {toast.title && (
          <h4 className="font-sans font-bold text-gray-900 text-sm leading-5">
            {toast.title}
          </h4>
        )}
        <p className="text-sm leading-5 font-medium text-gray-700 wrap-break-word">
          {toast.message}
        </p>
      </div>

      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={(e) => {
          e.stopPropagation();
          removeToast(toast.id);
        }}
        className="shrink-0 w-8 h-8 rounded-lg inline-flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
      </button>
    </motion.div>
  );
};

/**
 * Floating toast stack matching Modals.dc.html.
 */
export const ToastContainer = () => {
  const toasts = useToast((state) => state.toasts);

  return (
    <div className="fixed top-4 right-4 z-9999 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
