"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, MapPin, Tag } from "lucide-react";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/button";
import { isBusinessAccount } from "@/utils/account-type";
import type { User } from "@/types/auth";

/**
 * Props for the first-run DashboardEmpty state.
 */
export interface DashboardEmptyProps {
  user: User | null;
}

/**
 * First-run dashboard experience matching DashboardEmpty.dc.html (Proposal §9.9).
 * Guides new accounts through email verification, adding their address, and getting a first quote.
 */
export function DashboardEmpty({ user }: DashboardEmptyProps) {
  const isVerified = Boolean(user?.is_verified);
  const hasAddress = Boolean(user?.address?.street || user?.address?.city);
  const isBusiness = isBusinessAccount(user);

  const step2Done = isVerified;
  const step3Done = hasAddress;
  const activeStep = !step2Done ? 2 : !step3Done ? 3 : 0;

  return (
    <div className="flex flex-col gap-6">
      {!isVerified && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 md:gap-4 px-4 py-3.5 rounded-2xl bg-warning-bg text-warning-fg"
        >
          <Mail className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span className="flex-1 min-w-[240px] text-sm font-medium leading-5">
            <strong>Verify your email to start booking.</strong> We sent a 6-digit
            code to the address you signed up with.
          </span>
          <Link href="/app/account">
            <Button
              variant="secondary"
              size="sm"
              iconLeft={<Mail strokeWidth={2} />}
            >
              Enter code
            </Button>
          </Link>
        </div>
      )}

      {/* Welcome hero */}
      <section
        aria-labelledby="welcome-h"
        className="flex flex-wrap items-center gap-8 p-6 md:p-10 rounded-[32px] bg-white border border-gray-200"
      >
        <div className="flex-1 min-w-[280px] flex flex-col gap-4">
          <span className="text-[13px] font-bold tracking-[0.15em] uppercase text-brand-blue">
            Welcome to Momentum
          </span>
          <h1
            id="welcome-h"
            className="font-sans text-3xl md:text-4xl font-bold leading-tight tracking-tight text-gray-900"
          >
            Your first shipment is three steps away
          </h1>
          <p className="text-base leading-6 text-gray-600 max-w-[520px]">
            Get a price, book and pay, then follow it to the door. Everything you
            send will show up here.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/app/shipments/new"
              className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-brand-blue text-white text-[15px] font-bold hover:bg-brand-yellow hover:text-foreground hover:shadow-[0_0_0_3px_var(--color-white,#ffffff),0_0_0_5px_var(--color-brand-blue,#005db1)] transition-all duration-200"
            >
              <Tag className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>Get my first quote</span>
            </Link>
            <Link
              href="/app/track"
              className="inline-flex items-center gap-2 h-12 px-5 rounded-xl border-2 border-gray-200 bg-white text-foreground text-[15px] font-bold hover:border-brand-blue hover:text-brand-blue transition-colors"
            >
              <MapPin className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>Track a parcel</span>
            </Link>
          </div>
        </div>

        {/* Route illustration */}
        <div
          aria-hidden="true"
          className="hidden sm:flex w-full sm:w-[320px] h-[220px] rounded-3xl bg-brand-blue-tint items-center justify-center shrink-0"
        >
          <svg width="220" height="160" viewBox="0 0 220 160" fill="none">
            <path
              d="M30 120 C 70 40, 150 40, 190 110"
              stroke="var(--color-field-ring, #a9cbec)"
              strokeWidth="3"
              strokeDasharray="2 10"
              strokeLinecap="round"
            />
            <circle cx="30" cy="120" r="10" fill="var(--color-brand-blue, #005db1)" />
            <rect
              x="170"
              y="92"
              width="40"
              height="36"
              rx="6"
              fill="var(--color-brand-yellow, #fcb417)"
            />
            <path
              d="M170 104h40M190 92v12"
              stroke="var(--color-foreground, #171717)"
              strokeWidth="2"
            />
          </svg>
        </div>
      </section>

      {/* 3-step onboarding checklist */}
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Step 1: Create account */}
        <li className="flex flex-col gap-2.5 p-6 rounded-3xl bg-white border border-gray-200">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-success-bg text-success-fg inline-flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <strong className="text-base font-bold text-gray-900">
              Create your account
            </strong>
          </div>
          <span className="text-sm text-gray-500">Done. Nice.</span>
        </li>

        {/* Step 2: Verify email */}
        <li
          className={cn(
            "flex flex-col gap-2.5 p-6 rounded-3xl bg-white",
            activeStep === 2
              ? "border-2 border-brand-blue"
              : "border border-gray-200",
          )}
        >
          <div className="flex items-center gap-2.5">
            {step2Done ? (
              <span className="w-7 h-7 rounded-full bg-success-bg text-success-fg inline-flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </span>
            ) : (
              <span
                className={cn(
                  "w-7 h-7 rounded-full inline-flex items-center justify-center text-[13px] font-extrabold shrink-0",
                  activeStep === 2
                    ? "bg-brand-blue text-white"
                    : "bg-gray-100 text-gray-700",
                )}
              >
                2
              </span>
            )}
            <strong className="text-base font-bold text-gray-900">
              Verify your email
            </strong>
          </div>
          <span className="text-sm text-gray-600">
            {step2Done
              ? "Email verified."
              : "Needed before your first booking."}
          </span>
        </li>

        {/* Step 3: Add address (DESIGN-HANDOFF §4) */}
        <li
          className={cn(
            "flex flex-col gap-2.5 p-6 rounded-3xl bg-white",
            activeStep === 3
              ? "border-2 border-brand-blue"
              : "border border-gray-200",
          )}
        >
          <div className="flex items-center gap-2.5">
            {step3Done ? (
              <span className="w-7 h-7 rounded-full bg-success-bg text-success-fg inline-flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </span>
            ) : (
              <span
                className={cn(
                  "w-7 h-7 rounded-full inline-flex items-center justify-center text-[13px] font-extrabold shrink-0",
                  activeStep === 3
                    ? "bg-brand-blue text-white"
                    : "bg-gray-100 text-gray-700",
                )}
              >
                3
              </span>
            )}
            <strong className="text-base font-bold text-gray-900">
              Add your address
            </strong>
          </div>
          <span className="text-sm text-gray-600">
            {step3Done ? (
              "Default pick-up address saved."
            ) : (
              <>
                Required before you can book a shipment.{" "}
                <Link
                  href="/app/account?tab=addresses"
                  className="inline-flex items-center gap-1 font-bold text-brand-blue hover:text-brand-blue-dark"
                >
                  <MapPin className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>Add now</span>
                </Link>
              </>
            )}
          </span>
        </li>
      </ol>

      {/* Business account prompt */}
      {!isBusiness && (
        <section
          aria-labelledby="biz-h"
          className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-gray-200"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="biz-h"
              className="font-sans text-[17px] font-bold leading-6 text-gray-900"
            >
              Shipping for a company?
            </h2>
            <span className="text-sm text-gray-600">
              Request a business account to put your company and NIP / Tax Number
              on invoices and customs forms.
            </span>
          </div>
          <Link
            href="/app/account?tab=billing"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:text-brand-blue-dark"
          >
            <span>Request business account</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </section>
      )}
    </div>
  );
}
