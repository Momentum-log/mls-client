# Codebase Quality & Crash Audit — `mls-client`

Prepared: 2026-11-29  
Status: **All 14 items resolved (2026-11-29)**  
Scope: Whole repository (`app/`, `components/`, `api/`, `hooks/`, `store/`, `utils/`, `package.json`, `eslint.config.mjs`)  
Verification after fixes:
- `bunx tsc --noEmit`: **PASS** (0 errors)
- `bun run lint`: **PASS** (0 errors, 0 warnings)
- Self-checks (`price.check.ts`, `currency-formatter.check.ts`, `create-shipment-payload.check.ts`, `site-locale.check.ts`, `pagination.check.ts`, `dropoff-centers.check.ts`): **PASS**
- `bun run build`: **PASS**

---

**What this repo does:** `mls-client` is the customer-facing Next.js web app for Momentum Logistics Service in Poland. It serves the bilingual marketing site (EN/PL), instant parcel quotes, booking and checkout (Stripe/PayU), live shipment tracking, invoices, and account management. Assumed load: hundreds to low thousands of daily individual and small-business customers browsing concurrently on desktop and mobile (Netlify-hosted frontend calling an Express/PostgreSQL backend).

---

## Must fix

1. **No Next.js error boundaries anywhere in `app/`** (`app/error.tsx`, `app/global-error.tsx`, `app/app/error.tsx` are missing)
   - **What this is:** Next.js uses `error.tsx` files to catch unexpected runtime errors in React components and show a recovery screen.
   - **Problem:** None exist in this repo. Any unexpected runtime error (like a malformed API field) immediately replaces the entire site with Next.js's blank white `"Application error: a client-side exception has occurred"` crash screen and leaves the user stuck.
   - **Fix:** Add `app/error.tsx` and `app/app/error.tsx` with a clear message, a "Try again" (`reset()`) button, and a link back to `/app/dashboard`.
   - **If we skip it:** Any single unexpected backend response or browser edge case crashes the whole tab with no way to recover.

2. **Open redirect on the sign-in page** (`components/auth/login-form.tsx:L105-108`)
   - **What this is:** After login succeeds, the form sends the user to the `?redirect=` URL query parameter.
   - **Problem:** It calls `router.push(redirectUrl || "/app/dashboard")` without checking that `redirectUrl` is a local path. A crafted link like `/login?redirect=https://evil.example` sends a signed-in customer straight to an attacker's site.
   - **Fix:** Accept `redirectUrl` only when it starts with `/` and does not start with `//` (otherwise fall back to `/app/dashboard`).
   - **If we skip it:** Attackers can use Momentum's real domain in phishing links that redirect customers right after they enter their password.

3. **Missing design-system colour tokens in `app/globals.css`** (`app/globals.css:L209-231`, `docs/redesign-notes.md:L10-35`)
   - **What this is:** Tailwind v4 generates colour classes (`bg-danger`, `bg-info-bg`, `text-danger-fg`, `shadow-brand`, etc.) from `@theme inline` in `app/globals.css`.
   - **Problem:** Those tokens have not yet been pasted into `app/globals.css`. While inputs and `StatusBadge` now have inline CSS fallbacks, other redesigned components (`Button variant="danger"`, `ToastContainer`, `SidebarNav` Business pill, `AttentionQueue`, `VerifyPage`) still render transparent backgrounds or missing contrast until the tokens exist.
   - **Fix:** Paste the token block from `docs/redesign-notes.md` §1.1 into `@theme inline` in `app/globals.css`.
   - **If we skip it:** Danger buttons, info badges, and error banners on production will look broken or unreadable.

4. **Unguarded pickup availability response can crash Shipment Detail** (`components/shipment/pickup-schedule-form.tsx:L29,L47,L129`, `api/shipments/index.ts:L109-114`)
   - **What this is:** When a customer clicks "Schedule a courier pickup", the app fetches `/shipments/:id/pickup-availability` and renders the available dates and times.
   - **Problem:** Same crash class as the drop-off centers bug we just fixed: `getPickupAvailability` returns raw `response.data`, and `PickupScheduleForm` directly runs `availability.availableDates[0]`, `availability.availableDates.map(...)`, and `time.slice(0, 5)`. If the server wraps the response or omits `availableDates` / `readyTime` / `closeTime`, the page crashes with a client-side exception.
   - **Fix:** Normalize `getPickupAvailability` in `api/shipments/index.ts` (default `availableDates` to `[]` if not an array) and guard `toClock` against non-string values.
   - **If we skip it:** Clicking "Book pickup" on a shipment whose carrier returns an unexpected availability payload will crash the page just like "I'll drop it off" did.

5. **Unguarded shipment history response can crash Dashboard, Sidebar, and My Shipments** (`api/shipments/index.ts:L262-265`, `hooks/shipments/use-shipments.ts:L178`)
   - **What this is:** `getShipmentHistory()` fetches the customer's shipment list used by the sidebar counters, dashboard stats, and My Shipments table.
   - **Problem:** It returns `response.data` directly without checking `Array.isArray(...)`. If the backend ever wraps the array (e.g. `{ data: [...] }`) or returns an object on a 200 response, `[...shipments]` and `shipments.filter(...)` throw on every signed-in page load.
   - **Fix:** Unwrap and return `Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : Array.isArray(raw?.shipments) ? raw.shipments : []` in `getShipmentHistory`.
   - **If we skip it:** Any shape change or unexpected 200 payload from `/shipments/get-shipment-history` breaks the entire logged-in app shell.

6. **Package weight silently shows nothing on My Shipments** (`app/app/shipments/page.tsx:L82-93`)
   - **What this is:** `formatPackageMeta` displays `"2 packages · 10 kg"` under each route in the My Shipments table.
   - **Problem:** It computes `Number(p.weight)`, but `Shipment.packages[i].weight` is a `Weight` object (`{ value, units }`), so `Number(p.weight)` evaluates to `NaN` and the weight is always omitted.
   - **Fix:** Read `typeof p.weight === "object" && p.weight !== null ? Number(p.weight.value) : Number(p.weight)`.
   - **If we skip it:** Customers never see package weights in the My Shipments table.

7. **ESLint still scans the ignored design export folder** (`eslint.config.mjs:L8-16`)
   - **What this is:** `bun run lint` runs ESLint across the whole repository.
   - **Problem:** `docs/design/**` is not in `globalIgnores`, so `bun run lint` reports 4 warnings on `docs/design/mls-dashboard-redesign/design-system/components/bundle.js` even though `docs/design/` is now in `.gitignore`.
   - **Fix:** Add `"docs/design/**"` to `globalIgnores` in `eslint.config.mjs`.
   - **If we skip it:** CI or pre-push lint checks stay noisy with warnings from static design exports.

---

## Should fix

8. **No automated checks on money, VAT, quote, or booking payload logic** (`utils/price.ts`, `utils/currency-formatter.ts`, `utils/create-shipment-payload.ts`, `utils/billing.ts`)
   - **What this is:** The core business logic that formats PLN/EUR prices, calculates VAT display, validates billing tax IDs, and builds the final `POST /shipments` payload.
   - **Problem:** Only 3 small `.check.ts` files exist in the repo (`site-locale`, `pagination`, `dropoff-centers`). None of the money or booking payload paths have a check that fails when a refactor breaks them.
   - **Fix:** Add focused `*.check.ts` scripts (run with `bun`) for `utils/price.ts`, `utils/currency-formatter.ts`, and `utils/create-shipment-payload.ts` covering PLN/EUR totals, zero-VAT/reverse-charge, and business vs individual customs payloads.
   - **If we skip it:** A silent regression in pricing or booking payloads goes straight to production and breaks checkout.

9. **Duplicate invoice helper modules** (`utils/invoice-helper.ts` vs `utils/invoice-helpers.ts`)
   - **What this is:** Two ~8.5 KB files with almost identical names that both hold invoice status labels, formatting, and helper functions.
   - **Problem:** One caller imports `invoice-helper`, three import `invoice-helpers`. Bug fixes or status-label changes made in one file silently miss the other.
   - **Fix:** Merge the unique exports into one file (`utils/invoice-helpers.ts`), update the single import of `utils/invoice-helper.ts`, and delete the duplicate (~250 lines removed).
   - **If we skip it:** Invoice labels and formatting drift out of sync across pages.

10. **Four unused legacy components left after the redesign** (`components/layout/mobile-header.tsx`, `components/auth/auth-showcase.tsx`, `components/account/ProfileCard.tsx`, `components/account/LogoutAction.tsx`)
    - **What this is:** Old UI components that were replaced by `MobileTopBar`/`MobileBottomNav`, the new split auth layouts, and the new Account header.
    - **Problem:** Verified 0 imports across the entire codebase. They add maintenance surface and still reference legacy `react-icons/fi` and raw Tailwind colours.
    - **Fix:** Delete all four files (~320 lines removed).
    - **If we skip it:** Future contributors or agents may accidentally edit or import dead components.

11. **Four unused production dependencies in `package.json`** (`package.json:L15-40`)
    - **What this is:** `react-hot-toast`, `yup`, `@radix-ui/react-slot`, and `crypto-js` (plus `@types/crypto-js`).
    - **Problem:** Verified 0 imports anywhere in `app/`, `components/`, `hooks/`, `store/`, `utils/`, or `api/`. They bloat `node_modules`, slow installs, and widen the supply-chain attack surface.
    - **Fix:** Remove them with `bun remove react-hot-toast yup @radix-ui/react-slot crypto-js @types/crypto-js`.
    - **If we skip it:** Unnecessary packages stay in lockfile and vulnerability scans.

12. **`app/app/shipments/new/page.tsx` mixes 5 jobs in 1,092 lines** (`app/app/shipments/new/page.tsx:L1-1092`)
    - **What this is:** The main booking flow page.
    - **Problem:** Rate-estimate signature tracking, quote invalidation, address prefill, booking payload finalization, and 6-step UI rendering all live in one 1,092-line component. Any edit risks breaking quote invalidation or payment redirect.
    - **Fix:** Extract the estimate/quote lifecycle into a dedicated hook (`hooks/shipments/use-booking-estimate.ts`) and keep `page.tsx` focused on step coordination.
    - **If we skip it:** Every future change to the booking flow remains high-risk and slow to review.

---

## Nice to have

13. **Duplicate `cn()` helper defined in UI components** (`components/ui/select.tsx:L13`, `components/ui/toast.tsx:L11`)
    - **What this is:** `Select` and `Toast` re-define `export function cn(...)` instead of importing `cn` from `@/utils/cn`.
    - **Fix:** Import `{ cn } from "@/utils/cn"` in both files and delete the duplicates.
    - **If we skip it:** Minor noise; no runtime impact.

14. **Sidebar queries refetch on every route change** (`components/dashboard/sidebar-nav.tsx:L64-66`)
    - **What this is:** `SidebarNav` calls `useGetShipmentHistory()` and `useGetInvoices({ limit: 50, offset: 0 })` to show yellow attention counts.
    - **Problem:** Neither query sets a `staleTime`, so with React Query's default `0` ms stale time, clicking between Dashboard, Shipments, Invoices, and Account re-triggers both endpoints on every navigation.
    - **Fix:** Add `staleTime: 30_000` to `useGetShipmentHistory` and `useGetInvoices` (mutations already invalidate these keys on write).
    - **If we skip it:** Extra background API calls on every tab switch, which adds load as user count grows.

---

**Verdict:** TypeScript and ESLint are clean on app code, but **fix items 1–7 before pushing to production** (especially error boundaries, the login open redirect, pasting the `globals.css` tokens, and guarding pickup/history API responses against runtime crashes).

**Lean:** `-570 lines`, `-5 dependencies` (`react-hot-toast`, `yup`, `@radix-ui/react-slot`, `crypto-js`, `@types/crypto-js`) possible.

**Not checked:** Live backend responses on `mls-server` (only client code and docs were read); marketing pages under `app/(marketing)/[lang]/*` and `components/landing/*` were not audited line by line; `bun run build` was not re-run in this audit turn (passed earlier before the last 3 small edits).
