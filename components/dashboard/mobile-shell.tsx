"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  CirclePlus,
  LayoutGrid,
  Package,
  ReceiptText,
  Search,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { useAuthStore } from "@/store/auth-store";
import { getUserInitials } from "@/components/dashboard/sidebar-nav";
import logoLandscape from "@/public/images/logo-landscape.svg";

/**
 * Phone-width top bar matching DashboardMobile.dc.html (DESIGN-HANDOFF §2.1).
 * Shows the logo on the left and quick links to Track and Account on the right.
 */
export function MobileTopBar() {
  const { user } = useAuthStore();
  const initials = getUserInitials(user);

  return (
    <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-white border-b border-gray-100">
      <Link
        href="/app/dashboard"
        aria-label="Momentum Logistics dashboard"
        className="flex items-center"
      >
        <Image
          src={logoLandscape}
          alt="Momentum Logistics Service"
          className="h-7 w-auto object-contain"
          priority
        />
      </Link>

      <div className="flex items-center gap-2">
        <Link
          href="/app/track"
          aria-label="Find a shipment"
          className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gray-100 text-foreground hover:bg-gray-200 transition-colors"
        >
          <Search className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
        </Link>
        <Link
          href="/app/account"
          aria-label="Account"
          className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-brand-blue text-white font-bold text-sm leading-4"
        >
          {initials}
        </Link>
      </div>
    </header>
  );
}

const MOBILE_TABS = [
  { id: "home", label: "Home", href: "/app/dashboard", icon: LayoutGrid },
  { id: "new", label: "Ship", href: "/app/shipments/new", icon: CirclePlus },
  { id: "shipments", label: "Shipments", href: "/app/shipments", icon: Package },
  { id: "invoices", label: "Invoices", href: "/app/invoices", icon: ReceiptText },
  { id: "account", label: "Account", href: "/app/account", icon: UserIcon },
] as const;

/**
 * Phone-width five-item bottom tab bar matching DashboardMobile.dc.html
 * (DESIGN-HANDOFF §2.1, Proposal).
 */
export function MobileBottomNav() {
  const pathname = usePathname();

  const isTabActive = (href: string): boolean => {
    if (href === "/app/dashboard") return pathname === href;
    if (href === "/app/shipments") {
      return (
        pathname.startsWith("/app/shipments") &&
        !pathname.startsWith("/app/shipments/new")
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="App"
      className="md:hidden fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 gap-1 px-2 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] bg-white border-t border-gray-200"
    >
      {MOBILE_TABS.map((tab) => {
        const active = isTabActive(tab.href);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-xl text-[11px] font-semibold leading-[14px] transition-colors",
              active
                ? "text-brand-blue bg-brand-blue-tint"
                : "text-gray-600 hover:text-gray-900",
            )}
          >
            <Icon className="w-[22px] h-[22px]" strokeWidth={1.8} aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
