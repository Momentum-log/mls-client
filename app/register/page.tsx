"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import RegisterForm from "@/components/auth/register-form";
import { AuthRouteBackdrop } from "@/components/auth/auth-route-backdrop";
import { SUPPORT_PHONE_DISPLAY } from "@/components/ui/support-buttons";
import logoLandscape from "@/public/images/logo-landscape.svg";
import logoLandscapeWhite from "@/public/images/logo-landscape-white.svg";

/**
 * Customer registration page (standalone, without marketing header/footer).
 */
export default function RegisterPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-foreground">
      {/* Left: Brand navy account-type comparison */}
      <aside className="hidden lg:flex flex-col justify-between gap-10 p-12 bg-brand-navy text-white relative overflow-hidden">
        <AuthRouteBackdrop />

        <Link
          href="/"
          className="relative self-start inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow rounded-lg"
          aria-label="Momentum Logistics Services — Back to home"
        >
          <Image
            src={logoLandscapeWhite}
            alt="Momentum Logistics Services"
            className="h-10 w-auto object-contain"
            priority
          />
        </Link>

        <div className="relative flex flex-col gap-6 max-w-[440px]">
          <h2 className="font-sans text-[40px] font-medium leading-[46px] tracking-tight">
            Which account fits you?
          </h2>

          <div className="flex flex-col gap-3.5">
            <div className="p-[18px] rounded-[18px] bg-white/10 flex flex-col gap-1">
              <strong className="text-[17px] font-bold leading-6 text-white">
                Individual
              </strong>
              <span className="text-sm leading-5 text-navy-fg">
                Gifts, documents, luggage. Personal customs declaration.
              </span>
            </div>

            <div className="p-[18px] rounded-[18px] bg-white/10 flex flex-col gap-1">
              <strong className="text-[17px] font-bold leading-6 text-brand-yellow">
                Business
              </strong>
              <span className="text-sm leading-5 text-navy-fg">
                Company name and NIP / Tax Number on invoices and customs forms.
                Reviewed by our team.
              </span>
            </div>
          </div>

          <p className="text-[13px] leading-[18px] text-navy-muted">
            Your account type decides which customs form you file. It can&apos;t
            be changed per shipment.
          </p>
        </div>

        <span className="relative text-sm font-medium text-navy-fg">
          Help: WhatsApp {SUPPORT_PHONE_DISPLAY}
        </span>
      </aside>

      {/* Right: Registration form */}
      <main className="flex items-center justify-center px-6 py-12 lg:p-12">
        <div className="w-full max-w-[460px] flex flex-col gap-5">
          <Link
            href="/"
            className="self-start inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded-lg"
            aria-label="Momentum Logistics Services — Back to home"
          >
            <Image
              src={logoLandscape}
              alt="Momentum Logistics Services"
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>

          <h1 className="font-sans text-[30px] font-bold leading-9 tracking-tight text-gray-900">
            Create your account
          </h1>

          <RegisterForm />

          <p className="text-center text-xs text-gray-500">
            By creating an account, you agree to our{" "}
            <Link
              href="/terms"
              className="underline text-brand-blue hover:text-brand-blue-dark"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="underline text-brand-blue hover:text-brand-blue-dark"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
