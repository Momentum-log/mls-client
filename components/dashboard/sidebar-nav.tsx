"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  CirclePlus,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  ReceiptText,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { useAuthStore } from "@/store/auth-store";
import { useGetShipmentHistory } from "@/hooks/shipments/use-shipments";
import { useGetInvoices } from "@/hooks/invoices/use-invoices-api";
import { useAccountChangeStatus } from "@/hooks/auth/use-account-change";
import { isBusinessAccount } from "@/utils/account-type";
import { SupportButtons } from "@/components/ui/support-buttons";
import logoLandscape from "@/public/images/logo-landscape.svg";
import type { User } from "@/types/auth";

const ACTION_NEEDED_STATUSES = new Set([
  "CREATED",
  "PAYMENT_FAILED",
  "AWAITING_FULFILLMENT",
  "AWAITING_DROPOFF",
  "AWAITING_MLS_COLLECTION",
  "FAILED",
  "CREATION_FAILED",
]);

/**
 * Derives 2-letter initials from the customer's company or personal name.
 */
export function getUserInitials(user: User | null): string {
  const source =
    (isBusinessAccount(user) ? user?.companyName : null) ||
    user?.name ||
    user?.email ||
    "M";
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Props for the Momentum desktop SidebarNav component.
 */
export interface SidebarNavProps {
  onClose?: () => void;
  className?: string;
}

/**
 * Desktop app sidebar matching Sidebar.dc.html and DESIGN-HANDOFF §2.1:
 * logo, identity card, six nav items with yellow attention counts, help card, and Sign out.
 */
export function SidebarNav({ onClose, className }: SidebarNavProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const { data: shipments } = useGetShipmentHistory();
  const { data: invoicesData } = useGetInvoices({ limit: 50, offset: 0 });
  const { data: changeStatus } = useAccountChangeStatus();

  const shipmentsActionCount = useMemo(() => {
    if (!shipments) return 0;
    return shipments.filter((s) =>
      ACTION_NEEDED_STATUSES.has(String(s.shipmentStatus || "").toUpperCase()),
    ).length;
  }, [shipments]);

  const pendingInvoicesCount = useMemo(() => {
    const list = invoicesData?.invoices ?? [];
    return list.filter(
      (inv) => String(inv.status || "").toUpperCase() === "PENDING",
    ).length;
  }, [invoicesData]);

  const isBusiness = isBusinessAccount(user);
  const isPendingBusiness =
    !isBusiness &&
    changeStatus?.latestRequest?.status === "PENDING" &&
    changeStatus.latestRequest.direction === "UPGRADE";

  const displayName =
    (isBusiness ? user?.companyName : null) ||
    user?.name ||
    user?.email ||
    "Account";
  const initials = getUserInitials(user);

  const navItems = [
    {
      name: "Dashboard",
      href: "/app/dashboard",
      icon: LayoutGrid,
      count: 0,
    },
    {
      name: "New Shipment",
      href: "/app/shipments/new",
      icon: CirclePlus,
      count: 0,
    },
    {
      name: "Track Shipment",
      href: "/app/track",
      icon: MapPin,
      count: 0,
    },
    {
      name: "My Shipments",
      href: "/app/shipments",
      icon: Package,
      count: shipmentsActionCount,
    },
    {
      name: "Invoices",
      href: "/app/invoices",
      icon: ReceiptText,
      count: pendingInvoicesCount,
    },
    {
      name: "Account",
      href: "/app/account",
      icon: UserIcon,
      count: 0,
    },
  ];

  const isNavItemActive = (href: string): boolean => {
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
    <div
      className={cn(
        "w-[288px] h-full flex flex-col gap-5 px-5 py-5 bg-white border-r border-gray-200 overflow-y-auto",
        className,
      )}
    >
      {/* Logo */}
      <Link
        href="/app/dashboard"
        onClick={onClose}
        aria-label="Momentum Logistics dashboard"
        className="flex items-center px-2 py-1 shrink-0"
      >
        <Image
          src={logoLandscape}
          alt="Momentum Logistics Service"
          className="h-[34px] w-auto object-contain"
          priority
        />
      </Link>

      {/* Identity card (Proposal §9.1) */}
      <Link
        href="/app/account"
        onClick={onClose}
        className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100 hover:border-gray-200 transition-colors shrink-0"
      >
        <span
          aria-hidden="true"
          className="w-10 h-10 rounded-xl bg-brand-blue text-white flex items-center justify-center font-bold text-[15px] leading-5 shrink-0"
        >
          {initials}
        </span>
        <span className="flex flex-col gap-1 min-w-0">
          <span className="text-sm font-bold leading-[18px] text-foreground truncate">
            {displayName}
          </span>
          <span className="flex items-center gap-1 flex-wrap">
            <span
              className={cn(
                "text-[11px] font-bold leading-[14px] px-2 py-0.5 rounded-full",
                isBusiness
                  ? "bg-info-bg text-info-fg"
                  : isPendingBusiness
                    ? "bg-accent-light/30 text-accent-dark"
                    : "bg-gray-100 text-gray-700",
              )}
            >
              {isBusiness
                ? "Business"
                : isPendingBusiness
                  ? "Business · in review"
                  : "Individual"}
            </span>
            {user?.is_verified ? (
              <span className="text-[11px] font-bold leading-[14px] px-2 py-0.5 rounded-full bg-success-bg text-success-fg">
                Verified
              </span>
            ) : (
              <span className="text-[11px] font-bold leading-[14px] px-2 py-0.5 rounded-full bg-warning-bg text-warning-fg">
                Verify email
              </span>
            )}
          </span>
        </span>
      </Link>

      {/* Navigation */}
      <nav aria-label="App" className="flex flex-col gap-0.5">
        {navItems.map((item) => {
          const active = isNavItemActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 h-11 px-3 rounded-xl text-sm font-semibold transition-colors",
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
              <span className="flex-1 truncate">{item.name}</span>
              {item.count > 0 && (
                <span className="min-w-[22px] h-[22px] px-1.5 rounded-full inline-flex items-center justify-center text-xs font-bold bg-brand-yellow text-foreground tabular-nums">
                  {item.count > 99 ? "99+" : item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Help card */}
      <div className="mt-auto flex flex-col gap-2.5 p-4 rounded-2xl bg-brand-blue-tint shrink-0">
        <strong className="text-sm font-bold leading-5 text-gray-900">
          Need help?
        </strong>
        <span className="text-[13px] leading-[18px] text-gray-700">
          Real people in Łódź, on WhatsApp or email.
        </span>
        <SupportButtons channels={["whatsapp", "email"]} variant="grid" />
      </div>

      {/* Sign out */}
      <button
        type="button"
        onClick={() => logout()}
        className="flex items-center gap-3 h-11 px-3 rounded-xl text-sm font-semibold text-danger-fg hover:bg-danger-bg transition-colors cursor-pointer shrink-0"
      >
        <LogOut
          className="w-5 h-5 shrink-0"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <span>Sign out</span>
      </button>
    </div>
  );
}
