"use client";

import React from "react";
import { Check, Truck, Wallet } from "lucide-react";

/**
 * Props for the DashboardStats overview tiles.
 */
export interface DashboardStatsProps {
  activeCount: number;
  activeSublabel: string;
  completedCount: number;
  monthPrimary: string;
  monthSecondary: string | null;
  lifetimeLabel: string;
}

/**
 * Three overview stat tiles matching Main.dc.html and bundle.css `.mls-stat`:
 * Active shipments (blue), Completed (yellow), Spent this month + lifetime per currency (violet).
 */
export function DashboardStats({
  activeCount,
  activeSublabel,
  completedCount,
  monthPrimary,
  monthSecondary,
  lifetimeLabel,
}: DashboardStatsProps) {
  return (
    <section
      aria-label="Overview"
      className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4"
    >
      {/* Active shipments */}
      <div className="p-4 md:p-5 bg-white border border-gray-200 rounded-3xl shadow-xs flex flex-col">
        <span className="w-10 h-10 rounded-lg bg-brand-blue-tint text-brand-blue inline-flex items-center justify-center">
          <Truck className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="mt-4 font-sans text-2xl md:text-[28px] font-extrabold leading-8 tracking-tight text-brand-blue tabular-nums">
          {activeCount}
        </span>
        <span className="mt-0.5 text-sm font-semibold text-gray-900">
          Active shipments
        </span>
        <span className="mt-0.5 text-xs leading-relaxed text-gray-500">
          {activeSublabel}
        </span>
      </div>

      {/* Completed */}
      <div className="p-4 md:p-5 bg-white border border-gray-200 rounded-3xl shadow-xs flex flex-col">
        <span className="w-10 h-10 rounded-lg bg-brand-yellow text-foreground inline-flex items-center justify-center">
          <Check className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
        </span>
        <span className="mt-4 font-sans text-2xl md:text-[28px] font-extrabold leading-8 tracking-tight text-foreground tabular-nums">
          {completedCount}
        </span>
        <span className="mt-0.5 text-sm font-semibold text-gray-900">
          Completed
        </span>
        <span className="mt-0.5 text-xs leading-relaxed text-gray-500">
          Since you joined
        </span>
      </div>

      {/* Spend this month + lifetime (per currency) */}
      <div className="col-span-2 md:col-span-1 p-4 md:p-5 bg-white border border-gray-200 rounded-3xl shadow-xs flex flex-col">
        <span className="w-10 h-10 rounded-lg bg-accent-light/25 text-accent-dark inline-flex items-center justify-center">
          <Wallet className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="mt-4 font-sans text-2xl md:text-[26px] font-extrabold leading-8 tracking-tight text-accent-dark tabular-nums">
          {monthPrimary}
        </span>
        <span className="mt-0.5 text-sm font-semibold text-gray-900">
          Spent this month
        </span>
        <span className="mt-0.5 text-xs leading-relaxed text-gray-500">
          {monthSecondary ? `${monthSecondary} · ` : ""}
          Lifetime {lifetimeLabel}
        </span>
      </div>
    </section>
  );
}
