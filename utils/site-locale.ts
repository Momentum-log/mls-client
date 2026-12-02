/**
 * Locale helpers for the marketing site.
 *
 * Company and freight pages live under a language segment (`/en/...`, `/pl/...`).
 * The quote, tracking, auth and account screens stay unprefixed and English only.
 *
 * @module utils/site-locale
 */

export const SITE_LOCALES = ["en", "pl"] as const;

export type SiteLocale = (typeof SITE_LOCALES)[number];

export const DEFAULT_LOCALE: SiteLocale = "en";

/** Cookie that remembers the visitor's language choice across visits. */
export const LOCALE_COOKIE = "mls_lang";

const USER_LOCALE_STORAGE_PREFIX = "mls_lang_user_";

export const isSiteLocale = (value: string | undefined): value is SiteLocale =>
  SITE_LOCALES.includes(value as SiteLocale);

/** Reads the `mls_lang` cookie on the client, or `null` if absent/invalid. */
export const readLocaleCookie = (): SiteLocale | null => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]+)`),
  );
  const value = match?.[1];
  return isSiteLocale(value) ? value : null;
};

/** Reads a logged-in user's saved language preference from localStorage. */
export const readUserLocalePreference = (
  userId?: string | null,
): SiteLocale | null => {
  if (typeof window === "undefined" || !userId) return null;
  try {
    const stored = window.localStorage.getItem(
      `${USER_LOCALE_STORAGE_PREFIX}${userId}`,
    );
    return isSiteLocale(stored ?? undefined) ? (stored as SiteLocale) : null;
  } catch {
    return null;
  }
};

/**
 * Saves the language choice to the `mls_lang` cookie (for server redirects and
 * reloads) and, when signed in, per user ID in localStorage.
 */
export const persistLocalePreference = (
  locale: SiteLocale,
  userId?: string | null,
): void => {
  if (typeof document !== "undefined") {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  }
  if (typeof window !== "undefined" && userId) {
    try {
      window.localStorage.setItem(
        `${USER_LOCALE_STORAGE_PREFIX}${userId}`,
        locale,
      );
    } catch {
      // Ignore storage quota / private-mode errors
    }
  }
};

/** The locale a pathname is under, or `null` for an unprefixed page. */
export const localeFromPath = (pathname: string): SiteLocale | null => {
  const segment = pathname.split("/")[1];
  return isSiteLocale(segment) ? segment : null;
};

/** Prefixes a site path (`/ship`, `/`) with a locale. */
export const localePath = (locale: SiteLocale, path = "/"): string =>
  path === "/" ? `/${locale}` : `/${locale}${path}`;

/** Marketing routes that live under `/{lang}/...` and redirect when visited unprefixed. */
export const LOCALIZED_MARKETING_PREFIXES = [
  "/refund-policy",
  "/terms",
  "/privacy",
  "/cookies",
  "/shipping-estimate",
  "/track-shipment",
] as const;

export const isUnprefixedMarketingPath = (pathname: string): boolean =>
  LOCALIZED_MARKETING_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

/**
 * The same page in another language. Marketing routes under `/en/...` or `/pl/...`
 * swap their prefix; unprefixed marketing paths get prefixed; other paths lead
 * to that language's home page.
 */
export const switchLocalePath = (
  pathname: string,
  locale: SiteLocale,
): string => {
  if (localeFromPath(pathname)) {
    return `/${locale}${pathname.slice(3)}`;
  }
  if (isUnprefixedMarketingPath(pathname)) {
    return localePath(locale, pathname);
  }
  return localePath(locale);
};

/** A language tag that points at Poland: Polish (`pl`, `pl-PL`) or any `-PL` region. */
const isPolishTag = (tag: string): boolean => {
  const [language, region] = tag.trim().toLowerCase().split(/[-_]/);
  return language === "pl" || region === "pl";
};

/** Server side: `pl` when the browser's first language points at Poland. */
export const localeFromAcceptLanguage = (
  header: string | null,
): SiteLocale =>
  isPolishTag(header?.split(",")[0]?.split(";")[0] ?? "") ? "pl" : DEFAULT_LOCALE;

/**
 * Client side, no permission prompt: Poland's time zone or a Polish browser
 * language means `pl`, anywhere else `en`.
 */
export const detectBrowserLocale = (): SiteLocale => {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const inPoland =
    zone === "Europe/Warsaw" || navigator.languages.some(isPolishTag);
  return inPoland ? "pl" : "en";
};
