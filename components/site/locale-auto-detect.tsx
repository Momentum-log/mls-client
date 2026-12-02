"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import {
  detectBrowserLocale,
  persistLocalePreference,
  readLocaleCookie,
  readUserLocalePreference,
  switchLocalePath,
  type SiteLocale,
} from "@/utils/site-locale";

/**
 * Syncs the visitor's language preference across sessions and accounts:
 * 1. When a signed-in user has a saved per-user preference, apply it once per
 *    account switch and keep the `mls_lang` cookie in sync.
 * 2. On a brand-new visitor's first visit (no `mls_lang` cookie), auto-detect
 *    Poland vs international once and remember it.
 */
const LocaleAutoDetect = ({ locale }: { locale: SiteLocale }) => {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    // 1. Per-user preference when signed in (only once per user identity)
    if (userId && syncedUserRef.current !== userId) {
      syncedUserRef.current = userId;
      const userPref = readUserLocalePreference(userId);
      if (userPref) {
        persistLocalePreference(userPref, userId);
        if (userPref !== locale) {
          const search =
            typeof window !== "undefined" ? window.location.search : "";
          router.replace(`${switchLocalePath(pathname, userPref)}${search}`);
        }
        return;
      }
      const cookieLocale = readLocaleCookie();
      if (cookieLocale) {
        persistLocalePreference(cookieLocale, userId);
        return;
      }
    }

    // 2. Existing cookie preference wins — never override a visitor's choice
    if (readLocaleCookie()) return;

    // 3. First visit: detect from browser and remember in cookie
    const detected = detectBrowserLocale();
    persistLocalePreference(detected, userId);
    if (detected !== locale) {
      const search =
        typeof window !== "undefined" ? window.location.search : "";
      router.replace(`${switchLocalePath(pathname, detected)}${search}`);
    }
  }, [locale, pathname, router, userId]);

  return null;
};

export default LocaleAutoDetect;
