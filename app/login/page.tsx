"use client";

import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import LoginForm from "@/components/auth/login-form";
import { AuthRouteBackdrop } from "@/components/auth/auth-route-backdrop";
import { SUPPORT_PHONE_DISPLAY } from "@/components/ui/support-buttons";
import logoLandscape from "@/public/images/logo-landscape.svg";
import logoLandscapeWhite from "@/public/images/logo-landscape-white.svg";

/**
 * Customer sign-in page (standalone, without marketing header/footer).
 */
export default function LoginPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-foreground">
      {/* Left: Brand blue showcase panel */}
      <aside className="hidden lg:flex flex-col justify-between gap-10 p-12 bg-brand-blue text-white relative overflow-hidden">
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

        <div className="relative flex flex-col gap-4 max-w-[440px]">
          <h2 className="font-sans text-[44px] font-medium leading-[50px] tracking-tight">
            Every parcel, one place.
          </h2>
          <p className="text-[17px] leading-[26px] text-navy-fg">
            Book, pay, print labels and follow every shipment to the door.
          </p>
        </div>

        <span className="relative text-sm font-medium text-navy-fg">
          Help: WhatsApp {SUPPORT_PHONE_DISPLAY}
        </span>
      </aside>

      {/* Right: Sign-in form */}
      <main className="flex items-center justify-center px-6 py-12 lg:p-12">
        <div className="w-full max-w-[420px] flex flex-col gap-5">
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

          <div className="flex flex-col gap-1.5">
            <h1 className="font-sans text-[30px] font-bold leading-9 tracking-tight text-gray-900">
              Welcome back
            </h1>
            <p className="text-[15px] leading-[22px] text-gray-600">
              Sign in to manage your shipments.
            </p>
          </div>

          <Suspense fallback={<div className="h-80" />}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
