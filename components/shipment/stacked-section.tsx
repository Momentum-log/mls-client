"use client";

import React from "react";
import { Check, Pencil } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/utils/cn";

/**
 * Props for the Momentum StackedSection booking step container.
 */
export interface StackedSectionProps {
  id: string;
  title: string;
  /** Optional 1-based step number rendered inside the step badge. */
  stepNumber?: number;
  icon: React.ReactNode;
  children: React.ReactNode;
  summary?: React.ReactNode;
  isExpanded: boolean;
  isCompleted: boolean;
  onEdit?: () => void;
  headerAction?: React.ReactNode;
}

/**
 * Collapsible booking step card matching NewShipment.dc.html:
 * - Completed: compact white card with green check circle, summary, and Edit button.
 * - Expanded: 2px brand-blue frame with blue step badge and full form body.
 * - Upcoming: dashed border card.
 */
export const StackedSection: React.FC<StackedSectionProps> = ({
  id,
  title,
  stepNumber,
  icon,
  children,
  summary,
  isExpanded,
  isCompleted,
  onEdit,
  headerAction,
}) => {
  return (
    <section
      id={id}
      className={cn(
        "relative bg-white transition-all duration-200 overflow-hidden",
        isExpanded
          ? "border-2 border-brand-blue rounded-3xl"
          : isCompleted
            ? "border border-gray-200 rounded-[20px] hover:border-brand-blue/40"
            : "border border-dashed border-gray-300 rounded-[20px]",
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3",
          isExpanded ? "px-6 pt-6 pb-4" : "px-5 py-4",
        )}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className={cn(
              "w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 text-sm font-extrabold",
              isExpanded
                ? "bg-brand-blue text-white"
                : isCompleted
                  ? "bg-success-bg text-success-fg"
                  : "bg-gray-100 text-gray-600",
            )}
            aria-hidden="true"
          >
            {isCompleted && !isExpanded ? (
              <Check className="w-4 h-4" strokeWidth={2.6} />
            ) : stepNumber ? (
              stepNumber
            ) : (
              icon
            )}
          </span>

          <div className="min-w-0 flex-1">
            <h2
              className={cn(
                "font-sans font-bold text-gray-900",
                isExpanded
                  ? "text-xl leading-7"
                  : "text-[15px] leading-5",
              )}
            >
              {stepNumber ? `${stepNumber}. ${title}` : title}
            </h2>
            {!isExpanded && isCompleted && summary && (
              <div className="mt-0.5 text-sm text-gray-600">{summary}</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isExpanded && headerAction}
          {!isExpanded && isCompleted && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] border border-gray-200 bg-white text-[13px] font-semibold text-brand-blue hover:bg-brand-blue-tint transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Edit</span>
            </button>
          )}
        </div>
      </div>

      {/* Expanded Form Content */}
      <AnimatePresence mode="wait">
        {isExpanded && (
          <motion.div
            key="edit"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="px-6 pb-6 pt-1"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
