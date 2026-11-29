"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import {
  MobileTopBar,
  MobileBottomNav,
} from "@/components/dashboard/mobile-shell";
import { useAuthStore } from "@/store/auth-store";
import { getAccessToken } from "@/utils/auth-helper";
import { classifyAuthError } from "@/utils/auth-failure";

/**
 * Signed-in customer app shell matching DESIGN-HANDOFF §2.1:
 * 256px white desktop sidebar on gray-50 canvas (max-width 1104px, 28px top / 40px side padding),
 * switching to a top bar + 5-item bottom tab bar at phone width.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, updateUser } = useAuthStore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const isInitializing = React.useRef(false);
  // Snapshotted on mount so the refresh can tell a cold start (no cached
  // profile — a failure means log in again) from a warm one.
  const hasCachedUser = React.useRef(Boolean(user));

  // Refreshed on every app open, not only when the store is empty. The auth
  // store is persisted, so a returning user would otherwise be served a cached
  // profile forever — and `accountType` decides which customs declaration they
  // are shown, which an admin can change between sessions.
  useEffect(() => {
    const initAuth = async () => {
      if (isInitializing.current) return;

      const token = getAccessToken();
      if (!token) {
        setIsLoading(false);
        router.push(
          `/login?redirect=${encodeURIComponent(
            window.location.pathname + window.location.search,
          )}`,
        );
        return;
      }

      if (hasCachedUser.current) {
        setIsLoading(false);
      }

      isInitializing.current = true;
      try {
        const { getCurrentUser } = await import("@/api/auth");
        const response = await getCurrentUser();
        updateUser(response.data.user);
      } catch (error: unknown) {
        if (error instanceof Error && error.message === "Network Error") {
          console.error(
            "Backend API is unreachable. Please ensure the server is running on port 8000.",
          );
        } else if (classifyAuthError(error) === "SIGN_OUT") {
          console.error("Session ended", error);
        } else if (!hasCachedUser.current) {
          console.error("Auth check failed", error);
          router.push(
            `/login?redirect=${encodeURIComponent(
              window.location.pathname + window.location.search,
            )}`,
          );
        } else {
          console.error("Auth refresh failed", error);
        }
      } finally {
        isInitializing.current = false;
      }

      setIsLoading(false);
    };

    initAuth();
  }, [router, updateUser]);

  if (isLoading && !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 text-sm font-medium text-gray-600">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-50 text-foreground">
      {/* Mobile Top Bar */}
      <MobileTopBar />

      {/* Desktop Sidebar */}
      <aside className="hidden md:block shrink-0 h-full">
        <SidebarNav className="h-full" />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 h-full overflow-y-auto bg-gray-50">
        <div className="w-full px-4 pt-5 pb-28 md:px-6 md:pt-6 md:pb-10">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <MobileBottomNav />
    </div>
  );
}
