"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import RegisterForm from "@/components/auth/register-form";
import logoLandscape from "@/public/images/logo-landscape.svg";

/**
 * Customer registration page matching Register.dc.html.
 */
export default function RegisterPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-foreground">
      {/* Left: Brand navy account-type comparison */}
      <aside className="hidden lg:flex flex-col justify-center gap-6 p-12 bg-brand-navy text-white">
        <h2 className="font-sans text-[40px] font-medium leading-[46px] tracking-tight max-w-[440px]">
          Which account fits you?
        </h2>

        <div className="flex flex-col gap-3.5 max-w-[440px]">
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

        <p className="text-[13px] leading-[18px] text-navy-muted max-w-[440px]">
          Your account type decides which customs form you file. It can&apos;t
          be changed per shipment.
        </p>
      </aside>

      {/* Right: Registration form */}
      <main className="flex items-center justify-center px-6 py-12 lg:p-12">
        <div className="w-full max-w-[460px] flex flex-col gap-5">
          <Image
            src={logoLandscape}
            alt="Momentum Logistics Service"
            className="h-10 w-auto object-contain self-start"
            priority
          />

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
