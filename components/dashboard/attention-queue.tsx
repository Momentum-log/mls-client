"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Printer,
  X,
} from "lucide-react";
import { cn } from "@/utils/cn";
import type { AttentionItem, AttentionTone } from "@/components/dashboard/dashboard-utils";

const STORAGE_KEY = "mls.dashboard.hiddenTodos";

const CHIP_CLASSES: Record<AttentionTone, string> = {
  warning: "bg-warning-bg text-warning-fg",
  info: "bg-info-bg text-info-fg",
  success: "bg-success-bg text-success-fg",
  danger: "bg-danger-bg text-danger-fg",
};

function AttentionIcon({ type }: { type: AttentionItem["icon"] }) {
  switch (type) {
    case "payment":
      return <CreditCard className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />;
    case "pickup":
      return <CalendarDays className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />;
    case "label":
      return <Printer className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />;
    case "alert":
      return <AlertCircle className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />;
  }
}

/**
 * Props for the dashboard AttentionQueue component.
 */
export interface AttentionQueueProps {
  items: AttentionItem[];
}

/**
 * Action-first "Needs your attention" section matching Main.dc.html (Proposal §9.2).
 * Persists dismissed row IDs in localStorage so the customer can clear distractions.
 */
export function AttentionQueue({ items }: AttentionQueueProps) {
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const dismiss = (id: string) => {
    setHiddenIds((prev) => {
      const next = { ...prev, [id]: true };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  };

  const visible = items.filter((item) => !hiddenIds[item.id]);

  return (
    <section
      aria-labelledby="todo-h"
      className="bg-white border border-gray-200 rounded-3xl p-5 md:p-6 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="todo-h"
          className="font-sans text-lg md:text-xl font-bold leading-7 text-gray-900 flex items-center gap-2"
        >
          <span>Needs your attention</span>
          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[13px] font-bold leading-4 bg-brand-yellow text-foreground tabular-nums">
            {visible.length}
          </span>
        </h2>
        <span className="text-[13px] font-medium text-gray-500">
          Sorted by what expires first
        </span>
      </div>

      {visible.length > 0 ? (
        <ul className="flex flex-col gap-2.5">
          {visible.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-3 md:gap-4 p-3.5 md:p-4 rounded-2xl bg-gray-50 border border-gray-100"
            >
              <span
                className={cn(
                  "w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0",
                  CHIP_CLASSES[item.tone],
                )}
              >
                <AttentionIcon type={item.icon} />
              </span>

              <div className="flex-1 min-w-[200px] flex flex-col gap-0.5">
                <strong className="text-[15px] font-bold leading-[22px] text-gray-900">
                  {item.title}
                </strong>
                <span className="text-sm text-gray-600">
                  <span className="font-mono text-[13px] font-medium text-gray-700">
                    {item.ref}
                  </span>{" "}
                  · {item.detail}
                </span>
              </div>

              {item.timerLabel && (
                <span className="text-[13px] font-bold leading-[18px] px-2.5 py-1.5 rounded-[10px] bg-warning-bg text-warning-fg whitespace-nowrap">
                  {item.timerLabel}
                </span>
              )}

              <div className="flex items-center gap-1.5 ml-auto">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] bg-foreground text-white text-[13px] font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Hide for now"
                  className="w-10 h-10 rounded-[10px] inline-flex items-center justify-center text-gray-500 hover:bg-gray-200/70 hover:text-gray-900 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-4 rounded-2xl bg-eco-bg text-success-fg text-[15px] font-semibold leading-[22px]">
          You’re all caught up. Nothing needs your action right now.
        </p>
      )}
    </section>
  );
}
