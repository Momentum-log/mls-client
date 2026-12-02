"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  Check,
  Lock,
  LogOut,
  MapPin,
  Monitor,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import ProfileForm from "@/components/account/ProfileForm";
import AccountTypeCard from "@/components/account/AccountTypeCard";
import VerificationBanner from "@/components/account/VerificationBanner";
import ChangePasswordForm from "@/components/account/ChangePasswordForm";
import SessionSecurityCard from "@/components/account/SessionSecurityCard";
import { AddressSection } from "@/components/account/AddressSection";
import BillingAccountCard from "@/components/billing/billing-account-card";
import { Button } from "@/components/ui/button";
import { getUserInitials } from "@/components/dashboard/sidebar-nav";
import { useAuthStore } from "@/store/auth-store";
import { isBusinessAccount } from "@/utils/account-type";
import { loadPendingQuote } from "@/utils/pending-quote";
import { cn } from "@/utils/cn";

type AccountTab = "profile" | "addresses" | "billing" | "security";

const VALID_TABS: readonly AccountTab[] = [
  "profile",
  "addresses",
  "billing",
  "security",
];

/**
 * Signed-in Account page matching Account.dc.html (Proposal §9.8):
 * Profile header with initials, account-type/verification/Address-missing pills,
 * and four URL-synced tabs (Profile · Addresses · Business and billing · Security and sessions).
 */
export default function AccountPage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [hasPendingQuote, setHasPendingQuote] = React.useState(false);

  React.useEffect(() => {
    setHasPendingQuote(Boolean(loadPendingQuote()));
  }, []);

  const rawTab = searchParams.get("tab") as AccountTab | null;
  const activeTab: AccountTab =
    rawTab && VALID_TABS.includes(rawTab) ? rawTab : "profile";

  const setTab = (next: AccountTab) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.replace(`/app/account?${params.toString()}`, { scroll: false });
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-blue border-t-transparent" />
      </div>
    );
  }

  const isBusiness = isBusinessAccount(user);
  const hasAddress = Boolean(user.address?.street || user.address?.city);
  const displayName =
    (isBusiness ? user.companyName : null) || user.name || user.email;
  const initials = getUserInitials(user);

  const tabs: {
    id: AccountTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    dot?: boolean;
  }[] = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "addresses", label: "Addresses", icon: MapPin, dot: !hasAddress },
    { id: "billing", label: "Business and billing", icon: Building2 },
    { id: "security", label: "Security and sessions", icon: ShieldCheck },
  ];

  const rawNext = searchParams.get("next");
  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : null;

  return (
    <div className="flex flex-col gap-5">
      {!user.is_verified && <VerificationBanner />}

      {user.is_verified && hasAddress && (safeNext || hasPendingQuote) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-blue/30 bg-brand-blue-tint px-5 py-4">
          <div>
            <p className="text-sm font-bold text-gray-900">
              Your account is ready to finish your shipment
            </p>
            <p className="text-xs text-gray-600">
              Your saved quote details are waiting — continue directly to rates and booking.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() =>
              router.push(safeNext || "/app/shipments/new?source=quote")
            }
          >
            Continue to shipment
          </Button>
        </div>
      )}

      {/* Profile Header */}
      <header className="flex flex-wrap items-center gap-4 p-6 rounded-3xl bg-white border border-gray-200">
        <span
          aria-hidden="true"
          className="w-16 h-16 rounded-[18px] bg-brand-blue text-white flex items-center justify-center font-extrabold text-[22px] leading-6 shrink-0"
        >
          {initials}
        </span>

        <div className="flex-1 min-w-[220px] flex flex-col gap-1.5">
          <h1 className="font-sans text-2xl font-bold leading-8 text-gray-900">
            {displayName}
          </h1>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold",
                isBusiness
                  ? "bg-info-bg text-info-fg"
                  : "bg-gray-100 text-gray-700",
              )}
            >
              <Building2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              <span>{isBusiness ? "Business account" : "Individual account"}</span>
            </span>

            {user.is_verified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-success-bg text-success-fg">
                <Check className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
                <span>Email verified</span>
              </span>
            )}

            {user.is_phone_verified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-success-bg text-success-fg">
                <Check className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
                <span>Phone verified</span>
              </span>
            )}

            {!hasAddress && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-warning-bg text-warning-fg">
                Address missing
              </span>
            )}
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          iconLeft={<LogOut strokeWidth={2} />}
          onClick={() => logout()}
          className="text-danger-fg hover:bg-danger-bg hover:text-danger-fg"
        >
          Sign out
        </Button>
      </header>

      {/* Tabbed layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-5 items-start">
        <nav
          aria-label="Account sections"
          role="tablist"
          className="flex lg:flex-col gap-1 p-2 bg-white border border-gray-200 rounded-[20px] overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 min-h-[48px] px-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap",
                  active
                    ? "bg-brand-blue text-white"
                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900",
                )}
              >
                <Icon
                  className="w-5 h-5 shrink-0"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="flex-1 text-left">{tab.label}</span>
                {tab.dot && (
                  <span
                    aria-label="Needs attention"
                    className="w-2 h-2 rounded-full bg-brand-yellow shrink-0"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col gap-4 min-w-0">
          {activeTab === "profile" && (
            <section
              aria-labelledby="profile-info-h"
              className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-5"
            >
              <h2
                id="profile-info-h"
                className="font-sans text-lg font-bold text-gray-900 flex items-center gap-2.5"
              >
                <UserIcon
                  className="w-[22px] h-[22px] text-brand-blue"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>Personal information</span>
              </h2>
              <ProfileForm />
            </section>
          )}

          {activeTab === "addresses" && <AddressSection />}

          {activeTab === "billing" && (
            <>
              <AccountTypeCard />
              <BillingAccountCard />
            </>
          )}

          {activeTab === "security" && (
            <>
              <section
                aria-labelledby="password-h"
                className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-5"
              >
                <h2
                  id="password-h"
                  className="font-sans text-lg font-bold text-gray-900 flex items-center gap-2.5"
                >
                  <Lock
                    className="w-[22px] h-[22px] text-brand-blue"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>Change password</span>
                </h2>
                <ChangePasswordForm />
              </section>

              <section
                aria-labelledby="sessions-h"
                className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-4"
              >
                <h2
                  id="sessions-h"
                  className="font-sans text-lg font-bold text-gray-900 flex items-center gap-2.5"
                >
                  <Monitor
                    className="w-[22px] h-[22px] text-brand-blue"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>Where you&apos;re signed in</span>
                </h2>
                <SessionSecurityCard />
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
