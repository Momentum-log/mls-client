# Changelog

All notable changes to this project "Momentum Logistics Service" will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - 2026-12-16 - Pay in naira (NGN) through Paystack

**Requires:** `mls-server` branch `claude/paystack-ngn` (quotes with NGN totals, `paystack` in `GET /payments/gateways`, `preferredPaymentOption: "paystack"`). Against an older server nothing changes: NGN and Paystack stay hidden.

- **Added**: NGN as a third currency, shown only while the server reports `paystack.available`. The shipment currency switch, the shipping currency toggle and the top region menu (new "Nigeria" region) offer it; a remembered NGN choice falls back to EUR when Paystack is off.
- **Added**: Paystack as the payment method for naira, in the new-shipment drawer and the update-shipment modal. NGN shows Paystack only; PLN/EUR keep Stripe and PayU, unchanged.
- **Changed**: `formatCurrency`/`formatCurrencyCompact` format NGN as `₦23,000.00`; `toSupportedCurrency` narrows server currencies; invoice views show NGN invoices in naira. Discount checks send the real currency.
- **Changed**: the verify page names the gateway (Paystack or PayU) while a payment is still pending.
- **Tests**: NGN cases in `utils/currency-formatter.check.ts`.
- Verification: `bunx tsc --noEmit` (only the pre-existing missing `next-env.d.ts` SVG module errors) and `bun run lint` pass. `utils/price.check.ts` and `utils/site-locale.check.ts` fail the same way on `dev`.

## [Unreleased] - 2026-12-16 - "Current status" follows the admin's change

**Pairs with:** `mls-server` branch `claude/project-thread-q810yc` (status and timeline written and read together).

- **Fixed**: on a shipment's page, "Current status" could keep showing "In transit" after staff marked the shipment delivered. The shipment query (`useGetShipment`) now re-reads on every return to the tab (`staleTime: 0`, `refetchOnWindowFocus: "always"`) and polls every 15s instead of 60s while the shipment is not terminal.
- **Fixed**: when that re-read sees a new status, the shipments list and dashboard cache (`shipment-history`) is invalidated, so they show the same status.
- Verification: `bunx tsc --noEmit` and `bun run lint`.

## [Unreleased] - 2026-12-11 - "What are you shipping?" with 17 categories

**Requires:** `mls-server` branch `feat/6-shipment-categories`, which accepts `customs.itemCategory`.

- **Changed**: the customs step's "Category of Item" is now "What are you shipping?" with Olakunle's 15 categories plus Gift and Return Goods (MLS checklist #6). It has no default; the customer must pick one. The pick is saved as `customs.itemCategory`, and `categoryOfItem` is set from it: its own DHL code where DHL has one, otherwise 9 (Other).
- **Fixed**: the old labels did not match DHL24's code list. The form sent 9 as "Document" (DHL: Other), 11 as "Gift" (Sale of goods) and 32 as "Other" (Samples of goods). Codes now follow DHL24's dictionary in `utils/shipment-categories.ts`.
- **Changed**: tracking details and the customs summary show the category name instead of a raw code. Older shipments show DHL's name for their code.
- **Removed**: the per-branch category lists in `utils/account-type.ts`.
- **Tests**: `utils/shipment-categories.test.ts` (5).
- Verification: not run here beyond the new tests; run `bunx tsc --noEmit` and `bun run lint`.

## [Unreleased] - 2026-12-11 - Delivery options are Express, Economy and Ground

**Requires:** `mls-server` branch `feat/5-8-tiers-handling`, which returns `tiers` keyed `express` / `economy` / `ground`.

- **Changed**: `TIER_KEYS` and `ShippingTier.label` in `types/shipping.ts` are now Express, Economy and Ground (MLS checklist #5). `components/shipment/tier-selection.tsx` renders them in that order with the same three blurbs. Each option shows the window the server sends, which staff now set on the admin Hub and routing page.
- **Changed**: site copy in `components/site/copy/en.ts` and `pl.ts` names the three options Express, Economy and Ground, kept as product names in Polish too so they match what the quote shows.
- Verification: not run here (dependencies not installed in the agent workspace); run `bunx tsc --noEmit` and `bun run lint`.

## [Unreleased] - 2026-12-11 - Stripe is the default and recommended way to pay, PLN included

- **Changed**: `pickDefaultGateway` (`hooks/payments/use-payment-gateways.ts`) picks Stripe for every customer and both currencies. Before, a customer in Poland paying in PLN defaulted to PayU. PayU is still offered and selectable for PLN, and becomes the default only when Stripe is switched off (MLS checklist #7).
- **Changed**: the "Recommended" label is always on Stripe, never on PayU, in the new-shipment drawer (`components/shipment/summary-drawer.tsx`) and the update-shipment modal (`components/invoice/UpdateShipmentModal.tsx`). The modal also starts on Stripe instead of PayU for Polish addresses. Removed the unused `isPolishUser` flags.
- **Changed**: the payment FAQ in `components/site/copy/en.ts` and `pl.ts` no longer says PayU is the default in Poland.
- Server: no change needed. Stripe Checkout already takes PLN, and the server already defaults to Stripe.
- Verification: not run here (dependencies not installed in the agent workspace); run `bunx tsc --noEmit` and `bun run lint`.

## [Unreleased] - 2026-12-11 - Street field shows the street, and a missing postal code is asked for

- **Changed**: `resolveStreetAddress` (`utils/address-helpers.ts`) now picks the suggestion's main text when it is the street itself ("Długa 10", "8 Lekyes Road") and fits 35 characters, so the street field no longer repeats the city and country. A place whose main text is a name ("Blue Tower") still gets the short full description, then the parsed street, then the main text for the customer to trim (MLS checklist #2, Dec 11 call).
- **Changed**: with `mls-server` no longer guessing a postal code from the map pin, a place without one leaves the field empty and the existing "please add your postal code" prompt asks for it.
- **Tests**: `utils/address-helpers.test.ts` (street cases updated, two added).

## [Unreleased] - 2026-12-11 - Finish a Google address by hand on the home quote

- **Fixed**: Quick Quote (`components/site/home/booking-panel.tsx`) now shows an input for every part Google Places leaves out (city, US/CA state code, postal code), not only the postal code. Before, an address with no city from Google stopped at "pick a more specific address" with no way to type it. New `applyManualParts` in `utils/address-helpers.ts` merges the typed parts; EN and PL labels added in `components/site/copy/en.ts` and `pl.ts`.
- **Added**: `applyManualParts` unit tests in `utils/address-helpers.test.ts`.
- Verification: not run here (dependencies not installed in the agent workspace); run `bunx tsc --noEmit`, `bun test utils/address-helpers.test.ts` and `bun run lint`.

## [Unreleased] - 2026-12-08 - Address autocomplete, street resolution & postal code guardrails

- **Added**: shared `utils/address-helpers.ts` (`resolveStreetAddress`, `getMissingAddressFields`, `isNonPostalCountry`, `isPlaceholderPostalCode`, `isPlusCode`, `MAX_STREET_LENGTH = 35`) and unit tests (`utils/address-helpers.test.ts`, 14/14 passing).
- **Changed**: `LocationAutocomplete` (`components/ui/location-autocomplete.tsx`) and `usePlaceDetails` (`hooks/location/use-google-places.ts`, `retry: false`, attempt-keyed query) pass the clicked `AutocompleteSuggestion` alongside `PlaceDetails`, notify parents via `onPendingSelect` on click-to-switch, cancel in-flight selections when typing, release `selectedPlaceId` on non-fetching error for clean retries, and surface loading state via `onLoadingChange` + spinner.
- **Fixed**: Quick Quote (`components/site/home/booking-panel.tsx`, `components/site/copy/en.ts`, `components/site/copy/pl.ts`, `app/(marketing)/shipping-estimate/utils.ts`) keeps the selected suggestion's description, invalidates prior selection on click-to-switch, resolves street via `description <= 35` -> `details.street` -> `mainText` (paired with DHL-safe `splitStreetLine` on `mls-server`), removes the blind `"00000"` fallback, reveals an inline Postal Code input when Google omits a zip for postal-aware countries, validates missing city / country / US-CA state and all-zero placeholders, clears stale errors on edit, and disables submit while place details load.
- **Fixed**: Create Shipment & Shipping Estimate (`components/shared/address-fields.tsx`, `components/shipment/address-form.tsx`, `app/(marketing)/shipping-estimate/schema.ts`) remove the Find Address country lock, dispatch per-field Formik updates with post-commit validation so sibling pickup/dropoff sections never clobber each other, gate `usePostalLookup` on settled live zip to prevent 500ms stale overwrites, unlock City whenever Country is selected, show an inline bilingual banner for omitted fields (staying visible on `"00000"`), enforce 35-char street limit on `/shipping-estimate`, and make Postal Code optional for non-postal countries.
- **Removed**: unused duplicate `useAddressAutocomplete` and `usePlaceDetails` hooks from `hooks/location/use-location.ts`.
- Verification: `bunx tsc --noEmit`, `bun test utils/address-helpers.test.ts`, and `bun run lint` pass (0 errors).

## [Unreleased] - 2026-12-08 - Shared company legal info on all policy pages

- **Added**: shared `LegalCompanyInfo` component (`components/site/legal-company-info.tsx`) sourced from `SITE_CONTACT` and footer copy (`© {year} Momentum Logistics Services Sp. z o.o.`, registered office address, `KRS · NIP · REGON`, email, telephone, website) in EN and PL.
- **Changed**: rendered `LegalCompanyInfo` on all localized legal/policy pages (`app/(marketing)/[lang]/terms/page.tsx`, `app/(marketing)/[lang]/privacy/page.tsx`, `app/(marketing)/[lang]/cookies/page.tsx`) and deduplicated the inline company card in `app/(marketing)/[lang]/refund-policy/page.tsx`.
- Verification: `bunx tsc --noEmit` and `bun run lint` pass (0 errors, 0 warnings).

## [Unreleased] - 2026-12-04 - OSS VAT & Reverse-Charge invoice display updates

- **Added**: `"OSS"` VAT code and `departureCountry` / `displayLabel` support on `PublicPrice` (`types/shipping.ts`) and `DisplayPrice` (`utils/price.ts` `formatDisplayVatLabel`).
- **Changed**: replaced hardcoded `23%` VAT labels in `price-summary.tsx`, `tier-selection.tsx`, `booking-sidebar.tsx`, `mobile-booking-bar.tsx`, `InvoiceReceiptView.tsx`, and `InvoiceReceiptNew.tsx` to render dynamic OSS labels (`VAT DE 19% (OSS)`) and Reverse-Charge `np.` + `"Odwrotne obciążenie / Reverse charge"`.
- Verification: `bunx tsc --noEmit` passes (0 errors).

## [Unreleased] - 2026-12-02 - Full marketing-site Polish localization & instant language switcher

- **Fixed**: language selector in `HeaderRegionMenu` (`components/layout/header-region-menu.tsx`) now persists `mls_lang` cookie (and per-user preference in `localStorage` when signed in) and switches locale immediately on click, matching region/currency behavior without requiring a separate click on Save preferences.
- **Added**: full Polish (`pl`) translations and `/[lang]/...` localized routes for all remaining marketing pages: `/[lang]/refund-policy`, `/[lang]/terms`, `/[lang]/privacy`, `/[lang]/cookies`, `/[lang]/shipping-estimate` (including `QuoteResults` and `QuoteHowItWorks`), and `/[lang]/track-shipment` (+ `[id]` and `TrackShell`).
- **Changed**: `proxy.ts` now redirects `/` and unprefixed marketing routes to `/{locale}/...` using the saved `mls_lang` cookie; `LocaleAutoDetect` syncs per-user language preference on login; header, footer, and marketing CTAs stay within `/{locale}/...` so reloads and page transitions never drop back to English.
- Verification: `bunx tsc --noEmit` and `bun run lint` pass.

## [Unreleased] - 2026-12-02 - Refund policy, gateway availability, duplicate & invoice renewal fixes

**Requires:** `mls-server` public gateway availability endpoint (`GET /api/payments/gateways`) and invoice renewal/duplicate booking fixes.

- **Added**: full 12-section **Cancellations, Refunds and Complaints Policy** page at `/refund-policy` (`app/(marketing)/refund-policy/page.tsx`), linked from the footer legal bar (EN/PL), `/terms` §4 (replacing conflicting placeholder text), checkout summary drawer (`SummaryDrawer`), shipment cancellation card (`ShipmentCancellation`), and About FAQ (EN/PL).
- **Added**: `getPaymentGateways` (`api/payments/index.ts`) and `usePaymentGateways` (`hooks/payments/use-payment-gateways.ts`) so `SummaryDrawer`, `UpdateShipmentModal`, and `MlsCollectionPanel` only display active payment gateways and auto-select an available option.
- **Fixed**: shipment update & invoice drawer ID mismatch (`rawData.invoice.id ?? rawData.invoice.invoiceId`) in `app/app/shipments/[id]/page.tsx` and `components/invoice/InvoiceDrawer.tsx`, preventing shipment updates from falling into CREATE mode and creating duplicate shipments/invoices.
- **Fixed**: synchronous double-submit & redirect-window lock (`submittedRef` + `isRedirecting`) in `app/app/shipments/new/page.tsx` and `components/invoice/UpdateShipmentModal.tsx`.
- **Fixed**: cache invalidation (`["get-invoice", invoiceId]`, `["get-invoices"]`) and `onUpdateShipment` wiring in `app/app/invoices/[id]/page.tsx`.
- Verification: `bunx tsc --noEmit` and `bun run lint` pass (0 errors, 0 warnings).

## [1.60.2] - 2026-12-01 - Manual label download and tracking fixes

**Requires:** `mls-server` authenticated label download endpoint (`GET /api/shipments/:id/label`).

- **Added**: authenticated PDF label download (`downloadShipmentLabel` + `isServerLabelPath`) on Shipment Detail header and Documents card for S3/R2-backed labels.
- **Fixed**: `carrierTrackingUrl` added to `DEFAULT_SKIP_KEYS` in `utils/carrier-branding.ts` so external carrier tracking domains are no longer rewritten to `mls.com`.
- **Fixed**: public tracking (`/track-shipment` and `/track-shipment/[id]`) no longer misclassifies paid `LABEL_PENDING` / pre-scan manual shipments as unpaid (`CREATED`).
- **Changed**: display `carrierTrackingNumber` and `carrierTrackingUrl` on Shipment Detail, `/app/track`, and `PublicTrackingResult`; suppress raw `TRACKING_NOT_AVAILABLE` in `/app/track`; show `pickupConfirmationCode` and `pickupLocationCode` in `FulfillmentPanel` for manual pickups; hide `"Before handover"` checklist once in transit/delivered/cancelled; improve `LABEL_PENDING` copy in My Shipments and Payment Success.
- **Added**: regression check `utils/carrier-branding.check.ts`.
- Verification: `bunx tsc --noEmit`, `bun run lint`, and `bun run utils/carrier-branding.check.ts` pass.

## [1.60.1] - 2026-11-29 - Codebase audit fixes: error boundaries, security, guards, tests, cleanup

- Added: **Next.js error boundaries** (`app/error.tsx`, `app/app/error.tsx`) so unexpected client-side runtime exceptions show a recovery screen with `Try again` and navigation back to the dashboard/home instead of a blank crash screen.
- Fixed: **open redirect on login** (`components/auth/login-form.tsx`) by accepting `?redirect=` only when it is a local path (`/` and not `//`).
- Added: **missing design-system colour tokens** in `app/globals.css` (`@theme inline`) for `white`, `gray-50..900`, `canvas`, `info*`, `danger*`, `field-ring*`, and `shadow-brand`.
- Fixed: **runtime crash guards** for `getPickupAvailability` and `getShipmentHistory` (`api/shipments/index.ts`, `components/shipment/pickup-schedule-form.tsx`) so wrapped or incomplete API payloads fall back safely instead of throwing.
- Fixed: **package weight display on My Shipments** (`app/app/shipments/page.tsx`) where `Weight` objects evaluated to `NaN`.
- Changed: **ESLint configuration** (`eslint.config.mjs`) to ignore `docs/design/**`, bringing `bun run lint` to 0 errors and 0 warnings.
- Added: **regression checks** for pricing, currency formatting, and booking payloads (`utils/price.check.ts`, `utils/currency-formatter.check.ts`, `utils/create-shipment-payload.check.ts`).
- Changed: **booking estimate lifecycle extraction** (`hooks/shipments/use-booking-estimate.ts`, `app/app/shipments/new/page.tsx`), deduplicated `cn()` into `@/utils/cn`, and added `staleTime: 30_000` to `useGetShipmentHistory` and `useGetInvoices`.
- Removed: duplicate `utils/invoice-helper.ts`, 4 unused legacy components (`mobile-header.tsx`, `auth-showcase.tsx`, `ProfileCard.tsx`, `LogoutAction.tsx`), and 5 unused dependencies (`react-hot-toast`, `yup`, `@radix-ui/react-slot`, `crypto-js`, `@types/crypto-js`).

## [1.60.0] - 2026-11-29 - Customer app redesign

**Requires:** paste the missing design-system token block from `docs/redesign-notes.md` §1.1 into `@theme inline` in `app/globals.css` (not edited directly per project rules).

- Added: **design-system primitives** (`components/ui/status-badge.tsx`, `components/ui/tabs.tsx`, `components/ui/pagination.tsx`, `components/ui/support-buttons.tsx`, `hooks/use-pagination.ts`, `utils/pagination.ts`, `utils/pagination.check.ts`). `StatusBadge` renders solid-fill status pills with leading Lucide icons and marks `EXPIRED` invoices in danger red. `Pagination` persists rows-per-page in `localStorage` and resets to page 1 on size change.
- Changed: **double-border form fields and UI primitives** (`components/ui/input.tsx`, `components/ui/password-input.tsx`, `components/ui/select.tsx`, `components/ui/phone-input.tsx`, `components/ui/phone-input.css`, `components/ui/button.tsx`, `components/ui/modal.tsx`, `components/ui/card.tsx`, `components/ui/heavy-shipment-modal.tsx`, `components/ui/toast.tsx`). Every field now uses the Momentum double-border ring, `Button` supports `iconLeft`/`iconRight`, `Modal` supports the 48px intent-tinted icon chip, and toasts follow the flat high-contrast card style.
- Changed: **signed-in app shell** (`app/app/layout.tsx`, `components/dashboard/sidebar-nav.tsx`, `components/dashboard/mobile-shell.tsx`). Desktop uses a 256px white sidebar with identity card, Lucide navigation items with yellow action counts, and help card on a `bg-gray-50` canvas (`max-w-[1104px]`); phone width switches to a top bar plus 5-item bottom tab bar.
- Changed: **Dashboard** (`app/app/dashboard/page.tsx`, `components/dashboard/attention-queue.tsx`, `components/dashboard/dashboard-stats.tsx`, `components/dashboard/dashboard-empty.tsx`, `components/dashboard/dashboard-utils.ts`). Action-first "Needs your attention" queue sorted by soonest expiry with dismiss persistence, multi-currency non-converted spend tiles, recent shipments, quick actions, freight card, and a 3-step first-run checklist including "Add your address".
- Changed: **My Shipments and Shipment Detail** (`app/app/shipments/page.tsx`, `app/app/shipments/[id]/page.tsx`, `components/shipment/next-step-card.tsx`). Added search, status filter chips with counts, mobile card layout, and pagination to My Shipments; added a status-driven "Your next step" card, document list, and pre-filled support buttons to Shipment Detail.
- Changed: **New Shipment and payment states** (`app/app/shipments/new/page.tsx`, `components/shipment/stacked-section.tsx`, `components/shipment/booking-sidebar.tsx`, `components/shipment/address-required-modal.tsx`, `components/shipment/mobile-booking-bar.tsx`, `app/app/shipments/new/verify/page.tsx`, `app/app/shipments/payment-success/page.tsx`). Added right-hand progress & live summary sidebar with planned Extra cover slot, mobile segmented progress bar and sticky price footer, address-required booking gate, and redesigned payment verification/success states.
- Changed: **Track, Invoices, Account, and Sign-in doors** (`app/app/track/page.tsx`, `app/app/invoices/layout.tsx`, `app/app/invoices/page.tsx`, `app/app/invoices/[id]/page.tsx`, `components/invoice/InvoicesSidebar.tsx`, `app/app/account/page.tsx`, `components/account/AddressSection.tsx`, `app/(marketing)/login/page.tsx`, `app/(marketing)/register/page.tsx`, `components/auth/login-form.tsx`, `components/auth/register-form.tsx`, `app/auth/forgot-password/page.tsx`). Added two-pane invoices layout with icon tabs and pagination, 4-tab URL-synced Account page with Addresses tab and missing-address indicators, and redesigned Login, Register, and Forgot Password screens.
- Fixed: **client-side crash when opening "I'll drop it off" on Shipment Detail** (`utils/dropoff-centers.ts`, `utils/dropoff-centers.check.ts`, `api/shipments/index.ts`, `components/shipment/dropoff-center-list.tsx`). Unwrapped and normalized `/shipments/:id/dropoff-centers` responses and guarded missing `distanceKm`, `address`, and structured `operatingHours` objects before rendering.

## [1.59.0] - 2026-11-27 - Client meeting fixes: one footnote, currency switch, contact form, business accounts

**Requires:** `mls-server` PR #48 (contact endpoint, account change endpoints, hide rules). Merge it first. Until then the contact form shows an error and the account page hides the business card.

- Changed: **footnotes move into the summary of the selected option.** Rate and service cards no longer carry notes; the selected-rate panel (home quote, Get Quote page) and the review drawer (Create Shipment) show that option's notes and the route footnote. The home summary is the pattern for all three places.
- Changed: **no VAT amount at quote stage.** The quote shows the all-inclusive total and says VAT is confirmed at booking, because VAT depends on the billing details given then. The service list and review drawer on Create Shipment still show VAT.
- Added: **PLN / EUR switch on the Get Quote page** (shared `currency-toggle.tsx`, also used on the home panel). The region menu in the header now applies its currency as soon as a region is picked, so open price lists change at once.
- Added: **custom size** in Instant Quote: length, width, height and weight with cm/in and kg/lb, sent with its own units; 70 kg or more points to the freight team.
- Changed: company name "Momentum Logistics Services Sp. z o.o." on the contact page, terms, privacy, cookies and invoice placeholders; logo alt texts say "Momentum Logistics Services".
- Added: **contact form is live** (`POST /contact`) with success and error states and a hidden honeypot. Messages reach the admin inbox and the company mailbox.
- Added: **Business account card** on the account page: request a business account (company, NIP), withdraw a pending request, and, only while an admin allows it, switch back to an individual account.
- Changed: business signup shows that the business details are under review. The billing form offers the business section only to approved business accounts.

## [1.58.0] - 2026-11-16 - One all-inclusive price, billing details before shipping

**Requires:** `mls-server` PRs #45 (VAT matrix, all-inclusive `price`, both-currency quote, route footnotes) and #46 (billing profile, tax ID checks). Merge both first. Until then the price block falls back to the older `breakdown` total, and the billing step shows an error because the endpoints do not exist yet.

- Changed: **one all-inclusive price.** Quotes, the service list and the review drawer show "Total 130,00 zł" with "incl. 23% VAT 24,31 zł" under it, and "VAT 0,00 zł" when no VAT applies (`components/shipping/price-summary.tsx`, `utils/price.ts`). The Carrier and Handling fee rows are gone; nothing about how the price was built is shown.
- Changed: **switching PLN and EUR no longer asks for a new quote.** The quote carries the price in both currencies (`price.totals`), so the switcher only changes which total is read, on the home quote panel and in the booking form. The currency is no longer part of the quote signature, so a switch does not clear the chosen service. A route charged in one currency still says "Charged in EUR on this route". The booking is created in the currency on screen.
- Added: **route footnote** from the server in the site language (English or Polish), under the quote, the service list and the review drawer, plus the reverse-charge line when the server sends it (`components/shipping/route-footnote.tsx`).
- Added: **billing details step** after service selection in `/app/shipments/new`, required before the review and payment (`components/billing/billing-form.tsx`). Name, street, postcode, city, country, email and phone; "I'm ordering as a business" adds company name and NIP / EU VAT number, checked on blur with the official register. A register that is down says "we will verify it for you" and does not block the order. A number the register does not know shows a warning and the order is invoiced as a private customer. Prefilled from the account, saved on the account, and sent back to the step if the server refuses a booking for missing billing details. The same form is a card on `/app/account`.
- Added: the invoice page shows the VAT in PLN with the NBP rate and date on EUR invoices, and the reverse-charge line, when the server sends them.
- Changed: the currency list in the header region menu no longer names the United States; EUR is chosen as a currency.
- Removed: the `"US"` country fallbacks (`utils/address-country-helper.ts`, `hooks/use-user-country-code.ts`). With no browser or pickup country the country is simply unknown. Default currency: the customer's choice, then billing country, then pickup country (PL gives PLN), else EUR. Tax never reads it.
- Removed: the client-side "International First" to "First Class" rename (`app/(marketing)/shipping-estimate/utils.ts`); the server now sends the right name.
- Not included: address-proof upload (the company does not want it). If the server answers `ADDRESS_PROOF_REQUIRED` the billing step shows a generic "contact support" message.
- Verification: `bunx tsc --noEmit` (only the existing SVG import errors), `bun run lint`, `bun run build`.

## [1.57.0] - 2026-11-04 - Momentum shipments with no label

**Requires:** `mls-server` with Momentum tracking steps (no migration of its own). Merge the server first.

- Changed: **A Momentum shipment staff booked without a label** no longer tells the customer to print one (`components/shipment/fulfillment-panel.tsx`, `hasLabel`): it says there is nothing to print and to bring the parcel as arranged. The tracking timeline shows each step staff record (status, place and note) with no client change: the server sends them as timeline events.

## [1.56.0] - 2026-11-04 - Pickup or drop-off before paying, and labels our team prepares

**Requires:** `mls-server` with manual fulfilment (migrations `20261104120000_add_manual_fulfilment` and `20261104150000_add_carrier_tracking_url`).

- Added: **"Track on <carrier> site"** on the shipment page when staff added the carrier's tracking link with a label they prepared (`carrierTrackingUrl`). A label given as a link downloads through the existing "Download Label" button.
- Added: **"How will the parcel leave you?" on the review step, before paying** (`components/shipment/handover-choice.tsx`, `utils/handover.ts`). Drop it off, or courier pickup with a day (next working day onwards) and a ready-from / until window. Sent with the booking as `handover`; changing the service asks again.
- Added: **"Label Being Prepared"** for the new status `LABEL_PENDING` (our team books the label on the carrier's site). The shipment page, the payment success page and the status badge say "Our team is preparing your label", with no promised hours, and that it will be emailed. The shipment counts as active and can still be cancelled.
- Added: **staff-booked handover** (`handoverMode: "MANUAL"`): after our team uploads the label, the shipment page shows the booked pickup day and window, or the drop-off instruction, instead of the carrier booking buttons.
- Changed: the review step says the label is emailed after payment instead of asking for the handover afterwards.
- Verification: `bunx tsc --noEmit` (only the existing SVG import errors) and `bun run lint`.

## [1.55.0] - 2026-11-04 - Fixed currency on Momentum routes

**Requires:** `mls-server` with the Momentum charge-currency change.

- Changed: **the booking form says "Charged in EUR on this route"** instead of the currency switcher when the server prices a route in a fixed currency (Momentum's Nigeria <-> EU lanes, set by staff per lane). Prices and checkout already use the rate's own currency.
- Verification: eslint on the changed file and `tsc` (only the existing SVG import errors).

## [1.54.2] - 2026-11-04 - Booking form no longer crashes when the weight is cleared

- Fixed: **clearing a package's weight crashed the Create Shipment page** ("N.reduce(...).toFixed is not a function"). Formik stores an emptied number input as `""`, so the "Total weight" sum became a string and `.toFixed` threw. New `utils/package-weight.ts` (`toFiniteNumber`, `totalPackageWeight`) reads measurements as numbers (empty counts as 0) for the total weight, the customs gross weight, and the weight/dimension values sent for quotes on the booking form and the shipping estimate page.
- Verification: `bunx tsc --noEmit` (only the existing SVG import errors), eslint on the changed files, and a unit check of the helper.

## [1.54.1] - 2026-11-04 - Clear message when Nigeria <-> EU has no price

**Requires:** `mls-server` with the Nigeria-EU fall-through fix.

- Fixed: **the rate error toast shows the server's reason.** On the booking form and the shipping estimate page, a `400` from the quote now shows the server's message (for example "Online prices for shipping between Nigeria and the EU are not available right now. Please contact us for a quote.") instead of "Unable to calculate shipping rates" or "Request failed with status code 400". Other errors keep the generic text.
- Verification: eslint on the changed files and `tsc` (only the existing SVG import errors).

## [1.54.0] - 2026-11-04 - Momentum notes and HS code suggestions

**Requires:** `mls-server` with PR #25.

- Added (W5): **"Express shipping also available".** When a quote carries an `EXPRESS_ON_REQUEST` notice (Momentum's door-to-door Nigeria <-> EU lanes while express has no price), the booking form, the Ship page and the home quote panel show the message with a contact button. Once staff price express it arrives as a normal rate and the note disappears.
- Added (W5): **"Request a quote" over 30 kg.** Above Momentum's online weight limit (30 kg by default) the server returns no price and a `QUOTE_ON_REQUEST` notice, so those screens show a "Request a quote on WhatsApp" button instead of "No services available". Notices carry `contactUrl` (a WhatsApp chat with support, prefilled with weight and route); without it the buttons go to the contact page.
- Added (W7): **HS code suggestions while typing.** The customs tariff code field is now a combobox. Type a product word (3+ characters) or the first digits of a code (2+), or focus the empty field to search the item's description. Debounced 400 ms, cached per term, superseded requests cancelled. Only full 8-digit CN codes can be picked; headings show as context. A picked code shows "Suggested code ... please check it matches your item" with a link to its details. Keyboard: arrows, Enter, Escape. "Suggest a code" (MTech) stays.
- Verification: `bunx tsc --noEmit` (only the existing SVG import errors, which `next build` resolves), eslint on the changed files, and `bun run build` pass. Not yet checked against a running server.

## [1.53.0] - 2026-11-04 - November backlog, Phase A

- Changed (W1): **Global wording.** "From Poland" and "across Europe" became "worldwide" / "ship globally" in the page titles, descriptions, home, ship, freight and about copy (EN and PL). The Łódź address and the mission line stay. The home subheading names "partners you already trust" instead of carriers, and the stat reads "trusted courier networks". The partner logos stay.
- Changed (W1): **Insurance copy matches reality.** The Ship card reads "Insurance is your choice" and the FAQ explains that parcels travel under the carrier's standard liability.
- Changed (W1): **About page.** The "Old way" card is gone and "The Momentum way" spans the full width. The nine confirmed values sit in a 3 x 3 grid, each with a one-line description for review.
- Added (W1): **Photos in the Services menu.** The preview card shows a photo per service (Ship, Track and Freight share the hero photo with different crops until new photos arrive).
- Changed (W1): **"Ship a parcel" for signed-in customers** goes straight to `/app/shipments/new`. Guests still see the Ship page (D11).
- Fixed (W2a): quotes no longer send the placeholder contact "Estimate". A contact is sent only when it is real.
- Changed (W2c): when the server refuses a quote because the packages changed (`409`, `reason: QUOTE_MISMATCH`), the booking form says so and fetches prices again.
- Added (W2b): receipts say "Paid by Momentum staff" when staff recorded the payment (`paidBy: "STAFF"`).
- Added (W4): **Price breakdown.** Rates, tiers and the checkout summary show the VAT-inclusive total, with carrier price, "Handling fee", VAT (with its rate), any pickup fee and the total. Without a `breakdown` from the server the old net price is shown as before.
- Verification: `bunx tsc --noEmit`, `bun run lint`, `bun utils/site-locale.check.ts` and `bun run build` pass. The About page and Services menu were checked in a headless browser. The Polish wording has not been reviewed by a native speaker.

## [1.52.5] - 2026-11-03 - Client copy feedback

- Changed: Home hero reads "Ship globally, in minutes." (Polish "Wysyłaj globalnie"). Freight form hint says "the faster the quote". Mission reads "To be Europe's most trusted integrated logistics partner, taking the friction out of global trade." The "Global mindset" value is now "Reliability". Sustainability replaces the net-zero claim with "Working towards a lower-emission fleet" and the supplied text; the home, header and sustainability intro copy no longer promise net-zero.
- Added: Footer shows "Momentum Logistics Services Sp. z o.o." with KRS 0001197173, NIP 7272893300 and REGON 542847107.
- Removed: Home "Every shipment, one partner" section (`HomeShip`) and its copy. All "part of the Applespeed group" wording, in the footer and on the About page.
- Files changed: `components/site/copy/{en,pl}.ts`, `components/site/home/home-sections.tsx`, `components/layout/footer.tsx`, `app/(marketing)/[lang]/{page.tsx,about/page.tsx}`.
- Verification: `bun run build` succeeds, `bunx tsc --noEmit` and `bun run lint` clean, `bun utils/site-locale.check.ts` passes. Pages not reviewed in the browser. The Polish wording is my translation and has not been reviewed by a native speaker.

## [1.52.4] - 2026-11-03 - Descriptive placeholders

- Changed: **Form placeholders say what to type, not a sample value.** Names read "Full name", "First name" or "Last name" instead of "John Doe"; emails "Email address" instead of `name@example.com`; passwords "Password" and "Confirm password" instead of dots; company and tax fields "Company name" and "NIP / Tax Number"; codes "6-digit code" or "Verification code"; tracking fields "Tracking number"; addresses "Street address", "Country", "State or province", "City", "Postal code"; package and customs fields "Length", "Width", "Height", "Weight", "Value", "Item description", "Gross weight", "NIP number", "HS code"; the phone input "Phone number"; pickup notes "Notes for the driver". Covers sign-in, registration, password reset, account and verification modals, the address, package, customs and pickup forms, the instant quote, tracking, the 404 page and the home quick quote (`app/auth/forgot-password/page.tsx`, `app/(marketing)/shipping-estimate/page.tsx`, `components/{auth,account,shipment,shared,tracking,ui}/*`, `components/site/copy/{en,pl}.ts`).
- Verification: `bun run build` succeeds, `bunx tsc --noEmit` and `bun run lint` clean, `bun utils/site-locale.check.ts` passes. Placeholder text was not reviewed screen by screen in the browser.

## [1.52.3] - 2026-11-02 - Company film player

- Changed: **About page film has Momentum's own controls** (`components/site/company-film.tsx`). A yellow play button over the poster, and a bar with play/pause, a seek slider, elapsed and total time, mute and full screen, replacing the browser's controls. The bar fades while the film plays and returns on hover or keyboard focus. Every control is a labelled button or range input, in English and Polish.
- Changed: **Film frame spacing**. Even 16px padding on all four sides, the frame shrinks to the video's width, and the video's corner radius follows the nested-radius rule: inner radius = outer radius (32px) minus padding (16px) = 16px.
- Verification: `bunx tsc --noEmit` and `bun run lint` clean. In the browser: measured 16px padding on every side with 32px and 16px radii; play, pause, seek (to 15s), mute and the label changes all worked.

## [1.52.2] - 2026-11-02 - Quote loading state, About and Contact polish, package icons

- Fixed: **Quick quote showed an empty space while prices loaded** (`components/shipping/quote-results.tsx`). The loading skeleton was white blocks inside a white panel. It now shows a spinner with "Calculating rates across our courier networks…" and three grey placeholder rows, announced to screen readers (`role="status"`), until the prices replace it.
- Changed: **Company film is shown portrait (9:16)** on About (`app/(marketing)/[lang]/about/page.tsx`), in a navy patterned frame, instead of being cropped to 16:9.
- Changed: **About cards**. "Why we exist" cards carry icons (target, telescope, hourglass, rocket) and patterns; the four value cards are coloured, patterned cards with a large faint icon.
- Changed: **Contact channel cards** (WhatsApp, phone, email) have dot patterns and a large faint icon.
- Changed: **Package size presets use icons instead of emoji** on the instant quote and in the new-shipment flow (`app/(marketing)/shipping-estimate/page.tsx`, `components/shipment/package-form.tsx`).
- Verification: `bunx tsc --noEmit` and `bun run lint` clean. In the browser against the local API: the loading panel stayed on screen for the whole ~3 s request, then six prices replaced it; About and Contact checked at 1440px.

## [1.52.1] - 2026-11-02 - Quick quote sends contact details

- Fixed: **Home quick quote was rejected for guests** (`components/site/home/booking-panel.tsx`). The server answers 400 "Email and Phone are required for guest estimates", and the panel sent neither. It now has Email and Phone fields (the phone uses the shared country-code input, which now takes an `id` so its label is linked, `components/ui/phone-input.tsx`), prefilled for signed-in customers, sent as the pick-up contact. A phone shorter than 7 digits is stopped before the request, and server errors show their own message through `handleApiError`.
- Verification: `bunx tsc --noEmit` and `bun run lint` clean. In the browser against the local API: Łódź to Berlin with the small box returned 200 and six options; the address fields showed only the street.

## [1.52.0] - 2026-11-02 - Redesign feedback: brush headings, patterns, quick quote, auto language

- Added: **Brush highlight** (`components/ui/brush-highlight.tsx`, `components/ui/brush-strokes.ts`, styles in `app/globals.css`). The three hand-painted strokes from the Momentum design system, with a choice of stroke (1-3), colour (`yellow`, `blue`, `sky`, `green` or any CSS colour), thickness and flip. `MarkerHeading` now uses it (`markerColor`, `brush`, `thickness`, and `after` for a brushed word mid-sentence). Every page heading carries one: home, Ship, Freight, Sustainability, About, Contact, "Your shipping options" and "Track a parcel".
- Added: **Background patterns** (`.pattern-dots`, `.pattern-grid`, their `-light` versions and `.pattern-stripes-light` in `app/globals.css`) on every section and on the feature cards, plus decorative rings on the call-to-action, business, vision, ESG and headquarters cards (`components/site/rings.tsx`).
- Changed: **Home quick quote** (`components/site/home/booking-panel.tsx`). "Pick up from" and "Drop off to" are Google Places fields: picking a suggestion shows only the street while the country, state, city and postcode go into the quote payload. A package size chip supplies weight and dimensions, and "See prices" calls the quote API and shows the options in the panel. Changing an address, size or currency clears stale prices.
- Changed: **Courier logos** padded and contained so none is cropped; DPD uses its logo (`public/images/partners/dpd.png`).
- Changed: **"Every shipment, one partner" cards** are coloured, patterned cards with a large icon and number, each linking to the instant quote.
- Changed: **Contact**. The headquarters card is navy with icons and a "Get directions" link to Google Maps; the message form is shown disabled with a note to use WhatsApp, phone or email.
- Added: **Automatic language** (`components/site/locale-auto-detect.tsx`, `utils/site-locale.ts`). On the first visit, a browser in Poland's time zone or with a Polish language goes to `/pl`, everyone else to `/en`, without any permission prompt; the result is saved in the `mls_lang` cookie, so a language picked in the header always wins. The `/` redirect also treats any `-PL` browser region as Polish.
- Fixed: **Headings ignored `font-satoshi`** (`app/globals.css`). The global `h1`-`h6` WorkSans rule sat outside Tailwind's layers, so it beat every font class and the new pages showed WorkSans headings. It now lives in `@layer base`; headings without a font class are unchanged, and any heading that already carried a font class now gets that font.
- Verification: `bun utils/site-locale.check.ts` passes, `bunx tsc --noEmit` clean, `bun run lint` clean, `bun run build` succeeds. Checked in the dev server at 1440px and 375px: brush strokes, patterns, logos and cards render, all headings use Satoshi, and no `/en`, `/pl`, quote or tracking page scrolls sideways at 375px. Not checked: address suggestions and live prices, because the API at `localhost:8000` was not running.

## [1.51.0] - 2026-11-02 - Marketing site redesign

Implements the "Momentum Logistics — Marketing Website" design canvas across the public site.

- Added: **English and Polish pages under `/en` and `/pl`** (`app/(marketing)/[lang]/`, `utils/site-locale.ts`, `components/site/copy/{en,pl,index}.ts`). Home, Ship a parcel, Freight, Sustainability, About and FAQ, and Contact exist in both languages; the Polish dictionary is typed against the English one. `/` redirects to the saved language (`mls_lang` cookie) or the browser's (`proxy.ts`); `/about` and `/contact` redirect to `/en/...` (`next.config.ts`). Quote, tracking, auth and account screens stay unprefixed and English.
- Added: **New pages** `/[lang]/ship`, `/[lang]/freight` (with the live freight enquiry form, `components/site/freight-enquiry-form.tsx`, posting to `POST /inquiries`) and `/[lang]/sustainability`.
- Changed: **Header** (`components/layout/header*.tsx`). Services mega menu (Ship, Track, Freight, Sustainability), a language and region menu (language changes the URL and is remembered; region sets PLN or EUR in the country store), and a drop-down menu below `lg`. Footer rebuilt on navy with the new link columns and the current WhatsApp number.
- Changed: **Home page** (`components/site/home/*`). Hero with a quote-or-track panel: "See prices" hands the countries and postcodes to `/shipping-estimate`, 70 kg or more points to the freight enquiry, tracking goes to `/track-shipment/<number>`.
- Changed: **About** now holds the FAQ (`#faq`) with answers matching how the platform works (card or PayU, Fastest/Balanced/Economy); the old FAQ answers on `/legacy-home` are untouched.
- Changed: **Instant quote** (`app/(marketing)/shipping-estimate/page.tsx`, `components/shipping/quote-results.tsx`). New page heading, selectable option cards with a "Continue to booking" bar, and a how-it-works strip. The form itself is unchanged.
- Changed: **Public tracking** (`components/tracking/{track-shell,PublicTrackingResult}.tsx`). Inline search, four-stage progress, full event timeline, route summary, WhatsApp and email help prefilled with the tracking number, and "Copy share link".
- Changed: **Contact form** submits through the visitor's mail app (`mailto:`) instead of doing nothing; office hours and the map are omitted until the client provides them.
- Added: Theme tokens `brand-navy`, `brand-blue-dark`, `brand-blue-tint`, `navy-fg`, `navy-muted`, `eco-bg`, `warning-bg`, `warning-fg` (`app/globals.css`).
- Removed: The previous landing sections, its EN/PL store and hook, the old About components, the header and footer country selectors, and the shipping hero (`components/landing/{landing-*,language-toggle,stat-tile,translations}`, `hooks/use-landing-copy.ts`, `store/language-store.ts`, `components/about/*`, `components/shared/{header-,}country-selector.tsx`, `components/shipping/shipping-{hero,process-showcase}.tsx`).
- Notes: Design image slots without a supplied photo are left out (cards use icons instead); Google reviews, office hours and the map are not shown until the client supplies them; DPD shows as a wordmark until an official logo is provided.
- Verification: `bunx tsc --noEmit` clean, `bun run lint` clean, `bun run build` succeeds with `/en` and `/pl` prerendered for all six pages. Not checked in a browser.

## [1.50.0] - 2026-10-17 - DPD

- Added: **DPD shipments display like the other carriers** (`utils/carrier-branding.ts`). "DPD" in service names is shown as "MLS", as FedEx and DHL already are. DPD labels arrive as a PDF and download as `MLS-<TRACKING>.pdf` through the existing path (`utils/label-link.ts`).
- Fixed: **Drop-off for carriers without a location search** (`components/shipment/dropoff-center-list.tsx`, `components/shipment/fulfillment-panel.tsx`). When the server reports `dropoffSupported: false` (DPD for now), "I'll drop it off" explains that any of the carrier's pickup points or parcel shops takes the parcel, instead of calling the search and showing its "Not Supported" error.

## [1.49.0] - 2026-10-17 - Post-demo fixes

- Fixed: **Verifying your email took a reload to count** (`app/app/shipments/new/page.tsx`, `components/account/VerifyEmailModal.tsx`). The new-shipment page trusted the `verificationRequired=1` flag left in the URL by the guard redirect, even after the account was verified. Once the user is loaded, live account state decides and the stale flags are removed from the URL. After verifying, the modal follows `next` and refreshes the route cache.
- Fixed: **City search ignores Polish diacritics** (`utils/search-text.ts`, `components/ui/select.tsx`). "Lodz" finds Łódź, "krakow" finds Kraków. When the typed text matches a listed city apart from accents, the listed spelling is offered instead of a custom "Use …" entry.
- Fixed: **Actions follow the status staff set** (`components/shipment/fulfillment-panel.tsx`, `hooks/shipments/use-shipments.ts`, `utils/shipment-status.ts`). Once a shipment has moved past collection (In Transit, At Hub, Delivered…), the page shows "Collection Settled" instead of pickup and drop-off choices. The shipment is re-read every 60 seconds while it is active, and fulfilment options are re-read whenever its status changes. `canManageFulfillment` now includes `AWAITING_MLS_COLLECTION`, matching the server.
- Fixed: **"Contact Support" on the shipment page did nothing** (`components/shipment/support-options.tsx`). The Support Center now offers email and WhatsApp, both prefilled with the tracking number, and a phone call.

## [1.48.2] - 2026-10-15 - DHL label file named after the tracking number

- Changed: **Downloaded DHL labels are named `MLS-<TRACKING NUMBER>.pdf`, all uppercase** (`utils/label-link.ts`). Both buttons now use the MLS tracking number; the one in Shipment Preparation Instructions used to save as `shipping-label.pdf`. FedEx labels open from FedEx's own link, so their name is still FedEx's.

## [1.48.1] - 2026-10-15 - DHL labels download as a PDF

- Fixed: **DHL "Download Label" did nothing** (`utils/label-link.ts`, `app/app/shipments/[id]/page.tsx`, `components/shipment/shipment-preparation-instructions.tsx`)
  - DHL eCommerce returns the label PDF itself, which the server stores in `labelUrl` as `data:application/pdf;base64,…`. The button opened it in a new tab, and browsers block data URLs there. A data URL label now downloads as `label-<tracking number>.pdf`; FedEx's hosted https link still opens in a new tab.
  - `labelUrl` is now skipped by the carrier-branding pass (`utils/carrier-branding.ts`). Branding rewrote `fedex.com` to `mls.com` inside the URL, which the page then undid with a string replace (now removed), and it could equally rewrite bytes of a base64 PDF.

## [1.48.0] - 2026-10-14 - Server contract alignment, shipment cancellation, MLS collection, HS code suggestions

Brings the customer app in line with the server's v7.1 contract (mls-server PR #16) and adds the customer screens the engine already supports.
- Fixed: **Calls to routes the server does not serve**
  - The invoice list now calls `GET /invoices?limit&offset`. `/invoices/business/filter` never existed; status and search filtering stay client-side, since the server has neither.
  - Removed `POST /shipments/:id/request-invoice` and its "Request Shipment Invoice" button on the payment-success receipt. The invoice is created with the shipment, so there was nothing to request.
- Changed: **Shipment details require the owner** (`app/app/shipments/[id]/page.tsx`, `hooks/shipments/use-shipments.ts`)
  - `get-shipment` now answers 404 for anyone else's shipment. The page shows "Not in your account" with a link to public tracking instead of a red error, and 401/404 are no longer retried.
  - `/track-shipment/{id}?view=public` opts out of the signed-in redirect in `proxy.ts` and on the page itself, so that link cannot loop back.
- Fixed: **PayU payments still processing read as failed** (`app/app/shipments/new/verify/page.tsx`)
  - `verify-payment` answers `PENDING` with `retryAfterSeconds` while PayU is processing. The page now says it is confirming and polls, for about two minutes, before telling the customer not to pay again and that it will update by itself.
  - After a Stripe payment the page now opens the paid shipment by its tracking number rather than the shipments list.
- Added: **Shipment cancellation** (`components/shipment/shipment-cancellation.tsx`)
  - Unpaid shipments cancel at once. Paid shipments still with the customer open a request for staff, with an optional reason; an open request can be withdrawn. Approved and rejected outcomes show on the shipment, rejected with the staff note.
  - The 409 messages the server writes for the customer are shown as they come.
- Added: **MLS collection for DHL eCommerce exports** (`components/shipment/mls-collection-panel.tsx`, `hooks/shipments/use-collection-fee-return.ts`)
  - When `fulfillment-options` reports `handoverMode: MLS_COLLECTION`, the fulfillment panel shows the server's handover message and a "Request collection" action instead of pickup and drop-off.
  - A due fee is paid by card (Stripe) or PayU. On return the shipment page verifies the payment, polls a PayU `PENDING`, toasts the outcome and clears the query string.
  - `AWAITING_MLS_COLLECTION` ("Awaiting Collection") and `AT_HUB` ("In Transit") join the status vocabulary.
- Added: **HS code suggestions** (`components/shipment/hs-code-suggestion.tsx`)
  - "Suggest a code" on each customs item calls `POST /shipments/hs-codes/match`, fills the six-digit code and offers up to three alternatives. Vague descriptions show the server's tips instead of a guess.
- Fixed: **Lint** — 117 problems down to 0 (the last 4, in `api/index.ts` and `components/account/LogoutAction.tsx`, cleared once the session-security work from #34 was merged in).
  - Escaped JSX entities, removed unused imports and handlers, replaced `any` with real types, and moved state out of effects (`toast`, `select`, `toast-provider`, `VerifyPhoneModal`, `VerificationBanner`).
  - The About page map dots used `Math.random()` during render, which differs between server and client; they are now fixed positions.
- Removed: **Code nothing imports** — the legacy invoice hooks (`hooks/invoices/useInvoices.ts`, `use-invoices.ts`, `usePdfStatus.ts` and friends, plus their barrel), the unused invoice components (`InvoicePreview`, `InvoiceDetailModal`, `EmailInvoiceModal`, `InvoiceListPage`, `InvoiceActionsNew`, `InvoiceCardNew`, `InvoiceSummaryNew`, `InvoicesListNew`) and `store/invoice-store.ts`, the old `profile-form`, `rate-selection` and `estimate-form`, the address-verification screens, `stepper`, `badge`, `table`, `useNotification`, seven unused utils, and the `generateInvoice` / `confirmInvoice` / `regeneratePaymentLink` API calls only they used. Several of these still called routes the server does not serve.
  - Also removed the stray `patch_page.js` and the stale `lint-errors.json` / `docs/lint-errors-reference.md` report. `components/ui/spinner.tsx` and `utils/auth-debug.ts` were removed after confirming the session-security work doesn't use them either.

## [1.47.1] - 2026-08-26 - Remove mandatory location gate; address self-correction; payment auto-redirect

Client feedback on the shipment-creation flow: users were being hard-blocked behind a browser geolocation prompt before they could even see the form, the address fields didn't let people correct an auto-filled State/Province, and a successful payment dumped users on a page full of buttons instead of just taking them to their shipment.
- Removed: **Mandatory location-permission gate** (`app/app/shipments/new/page.tsx`)
  - Deleted the `permission === "denied"` overlay and the `permission !== "granted"` spinner that blocked the entire multi-step form from rendering until the browser's geolocation prompt was answered. The form now renders immediately regardless of location-permission state.
  - Deleted `hooks/use-location-permission.ts` and `components/ui/location-permission-overlay.tsx` — both were introduced in 1.35.0 for this gate and have no other callers.
  - There is no notification-permission gate anywhere in this codebase to remove alongside it; the only "Notification"-named code is an unrelated in-app toast hook.
- Changed: **Address fields allow manual correction, plus a non-blocking accuracy nudge** (`components/shared/address-fields.tsx`, `components/shipment/address-form.tsx`)
  - State/Province now has `allowCustom` (mirroring the City field), so a user can type over an auto-filled or wrong-looking state instead of being limited to the fetched options list. Country stays a strict dropdown since it drives the state/city lookups and the phone-country match validation.
  - Added a small, persistent, non-blocking hint in the "Physical Address" section of the pickup/drop-off forms asking users to double-check name, street, postal code, and state/city are accurate — it never gates the "Continue" button and adds no new validation rules.
- Changed: **Payment verification success auto-redirects into the shipment** (`app/app/shipments/new/verify/page.tsx`)
  - Replaced the "Download Label / Arrange Collection / Track / Dashboard" button block with a brief "Redirecting you to your shipment…" state; a new effect pushes to `/app/shipments/{shipmentId}` ~1.8s after a successful verification (falls back to `/app/shipments` if `shipmentId` is somehow absent from the URL).
  - The failure branch ("Try Again" / "Return to Dashboard") is unchanged.

## [1.47.0] - 2026-08-22 - Account type at sign-up drives the customs declaration
API v4.3 records at sign-up whether an account belongs to a business or a private individual, so the shipment flow no longer has to ask. The per-shipment "Business or Individual?" toggle is gone; the customs branch is derived from the account.
- Added: **Account type at sign-up** (`components/auth/register-form.tsx`, `types/auth.ts`)
  - Segmented Individual / Business control. Choosing Business reveals optional `companyName` and `nip` inputs.
  - Both company fields are omitted from the payload entirely on an individual account — the server rejects them rather than dropping them, and its minimum length is 1, so empty strings are not an option either. Switching back to Individual clears them.
  - A `409` now offers "sign in instead" rather than a generic failure.
  - `User` gains `accountType`, `companyName` and `nip`; `defaultCustomsType` is removed, having never existed server-side.
- Added: **`utils/account-type.ts`** — the single home for `accountType → customsType` and the per-branch customs category lists. One copy of the rule, so the customs form and the estimate step cannot disagree.
- Changed: **Customs form derives its branch** (`components/shipment/customs-form.tsx`)
  - Deleted the Business/Individual toggle. The declaration type is shown read-only, sourced from the account.
  - `customsType` is no longer form state. It was frozen at mount, so a profile arriving from the background session refresh after the form rendered would show one branch and submit the other — the exact stale-account-type failure this release exists to prevent.
  - `nipNr` is prefilled from `user.nip` and its input hidden when the profile already has one; it is still required, and still never sent, on the individual branch.
  - Category options follow the branch — `31` and `91` are business-only. A selection that the branch stops accepting resets rather than being submitted and rejected.
  - `firstName` / `secondaryName` now enforce the schema's 30-character cap, which an auto-filled package description could breach.
- Added: **Shipper declarations** (`components/shipment/customs-form.tsx`)
  - `customAgreements` was never sent. It now renders as checkboxes — four on the business branch, two on the individual one — and blocks submit until confirmed.
  - `notProhibitedGoods` and `notRestrictedGoods` are typed `enum [true]` server-side, so an unticked box blocks rather than sending `false`. Enforced with `z.literal(true)` in the same validator as every other field.
- Changed: **Profile shows account type, not a customs preference** (`components/account/ProfileForm.tsx`)
  - Replaced the "Default Customs Entity" dropdown, which the server never accepted, with a read-only account type and editable company name / NIP for business accounts.
  - The PATCH body is now built explicitly rather than posting the whole form, so company details never reach a non-business account.
- Fixed: **Session refresh on app open** (`app/app/layout.tsx`) — `getCurrentUser()` ran only when the store was empty, and the store is persisted, so a returning user was served a cached profile indefinitely. `accountType` decides which customs declaration is filed and an admin can change it between sessions. It now refreshes on every mount, behind the cached profile so first paint is unaffected, and a failed refresh no longer logs a warm session out.
- Changed: **`docs/client-shipping-endpoints-guide.md`** — it still instructed the reader to collect `customsType` from the user, which is exactly the step this release removes. Marked superseded with the derivation, and corrected two interface errors the v4.3 guides call out: `nipNr` belongs on the business branch only, and `invoiceNr` / `invoiceDate` / `invoice` were never required. `types/shipping.ts` already had these right; only its comment said otherwise.
- Fixed: **Unverified accounts got a generic error** (`app/app/shipments/new/page.tsx`) — the server refuses them in the service layer, so the throw arrives as a `500` rather than a `403`. Matched on the message and routed to email verification.

## [1.46.0] - 2026-08-21 - Freight partnership landing page
The Momentum freight-partnership campaign page (`docs/new-landing-page/`) is now the site's front door at `/`. It shipped as a self-unpacking single-file React bundle; its sections were decoded and re-implemented as Next.js components against the existing UI kit and design tokens.
- Added: **Landing sections** (`components/landing/`)
  - `landing-hero.tsx`, `landing-video.tsx`, `landing-partners.tsx`, `landing-inquiry-form.tsx`, `landing-company.tsx`, `landing-sustainability.tsx`, plus `eyebrow.tsx`, `marker-heading.tsx` and `stat-tile.tsx` primitives.
  - Inline styles converted to Tailwind against the existing theme tokens; the bundle's runtime `lucide.createIcons()` wrapper dropped in favour of `lucide-react` imports.
  - Reuses `components/ui/button`, `components/ui/select` and `components/shared/container` rather than duplicating them. `FAQSection` is appended unchanged.
- Added: **Live inquiry submission** (`types/inquiry.ts`, `api/inquiries/index.ts`, `hooks/inquiries/use-inquiries.ts`)
  - "Become a partner" posts to `POST /inquiries` via the shared `apiClient`, so the request carries the configured base URL plus the `X-Guest-ID` / `X-MLS-Key` headers. Replaces the bundle's hardcoded `fetch` to a production URL.
  - The freight `Select` emits lowercase; the payload boundary maps it to the API's uppercase `freightTypes` enum array.
  - Errors surface through `handleApiError`. Added a client-side guard on freight type — the custom select is not covered by native `required` validation, so an empty selection previously cost a round trip to be rejected.
- Added: **Bilingual landing copy** (`components/landing/translations.ts`, `store/language-store.ts`, `hooks/use-landing-copy.ts`)
  - Full EN/PL dictionary ported from the bundle. The Polish table is typed against the English one, so a missing translation is a compile error.
  - Copy that the original scattered across inline `lang === "pl" ? ... : ...` ternaries and a thrice-duplicated `getCtaLabel()` is folded into the dictionary as real keys.
  - Preference persists to `sessionStorage`; rehydration is read via `useSyncExternalStore` so a stored Polish preference does not trigger a hydration mismatch.
- Added: **EN | PL toggle in the header** (`components/landing/language-toggle.tsx`, `components/layout/header.tsx`)
  - Rendered on `/` only, since only the landing sections are translated. Held to `lg` and up on desktop — at exactly `md` the nav, country selector and CTA already fill the header row. Below `md` it appears in the mobile menu.
- Changed: **`components/ui/input.tsx`** — optional `label` prop matching the label treatment in `components/ui/select.tsx`. Backwards compatible with every existing call site.
- Changed: **`app/globals.css`** — added `--color-success`, `--color-success-bg`, `--color-success-fg` tokens for the sustainability section.
- Changed: **Quote CTAs point at the real quote engine.** The header's "Get a Quote" and the hero's primary CTA both route to `/shipping-estimate`; only the hero's secondary CTA scrolls to the enquiry form. The two journeys stay distinct.
- Added: **`/legacy-home`** — the previous landing page, preserved verbatim behind `robots: noindex, nofollow` and unlinked from the app. Every `components/home/*` file is untouched and still importable.
- Added: Landing assets under `public/images/landing/`, `public/images/partners/` and `public/videos/`. The 6.4 MB company video carries a generated poster and `preload="none"`, so it only downloads on play.

## [1.45.0] - 2026-08-08 - MLS API v4 Migration (Rate Tiering & Post-Payment Fulfillment)
**Breaking.** The server no longer accepts the previous `create-shipment` contract, so every booking attempt was being rejected until this change.
- Added: **Rate tier selection** (`components/shipment/tier-selection.tsx`, `types/shipping.ts`, `store/shipment-store.ts`)
  - Replaced the per-service rate list with Fastest / Balanced / Economy tiers. Handles fewer than three tiers, since a route with one viable option returns one.
  - The customer picks a price and a delivery window; the server picks the carrier. `carrierSlug` and the client-asserted price are gone.
  - Store now holds `estimateId` + `selectedTier`; removed `selectedRate`. Deleted `components/shipment/service-selection.tsx`.
  - Surfaces per-tier `warnings[]` and carrier `errors[]`, neither of which was previously rendered.
- Added: **Post-payment fulfillment** (`components/shipment/fulfillment-panel.tsx`, `hooks/shipments/use-fulfillment.ts`)
  - Courier pickup and drop-off moved off the creation form and onto the shipment page, where the carrier and leg are known. Reachable from both post-payment return pages.
  - Renders controls only per `/fulfillment-options`; capability is never inferred from the carrier name.
  - Polls while the label generates, so arriving straight from checkout resolves without a manual refresh.
  - A refused pickup keeps both options open; a refused cancellation never clears local state.
- Added: **Shared status vocabulary** (`utils/shipment-status.ts`)
  - The 15 real server statuses with labels, tones and action gates. Replaces scattered string comparisons, including a drop-off control gated on `"LABEL_CREATED"` — a status the server has never emitted.
- Changed: **Create-shipment payload** (`utils/create-shipment-payload.ts`, `app/app/shipments/new/page.tsx`, `components/invoice/UpdateShipmentModal.tsx`)
  - Sends `estimateId` + `routingRef`; drops `carrierSlug`, `rate`, `fulfillmentType`, `pickupDetails`, `dropoffCenterId`.
  - Handles `409 Quote Expired` by re-quoting instead of retrying, and discards a quote whenever the shipment changes — a stale `estimateId` still resolves server-side and would book the previous quote at a price the customer never saw.
  - Added the PayU/EUR guard to the update modal, which the creation drawer already had.
- Changed: **Tracking status** (`components/tracking/TrackingOverview.tsx`, `types/shipping.ts`)
  - Branch on `shipmentStatus`; the carrier's own wording is shown separately as `carrierStatus`. Previously the carrier's text shadowed the real status, which is why paid shipments looked "in transit" immediately.
- Fixed: **Pickup scheduling never worked** (`components/shipment/pickup-schedule-form.tsx`)
  - It posted a flat address to an endpoint expecting the nested shape, failed every time, and silently fell back to locally-generated dates — showing collection dates no carrier had confirmed. Now driven by the carrier's real `availableDates`, with `accessTime` treated as a duration and `remarks` capped at the carrier's 60 characters.
- Fixed: Dashboard "active" count included unpaid and failed shipments (`hooks/shipments/use-shipments.ts`).
- Fixed: Carrier names leaked through unbranded error text on the quote screen.

## [1.44.13] - 2026-07-30 - Courier Pickup & Drop-off Center Flow Enhancements
- Added: **Fulfillment Mode Selection & Toggle UI** (`components/shipment/fulfillment-type-toggle.tsx`, `components/shipment/fulfillment-info-modal.tsx`)
  - Added segmented toggle switch for choosing between Courier Pickup and Center Drop-off during shipment creation.
  - Provided info triggers launching modals with detailed guidelines and process descriptions for both fulfillment options.
- Added: **Pickup Scheduling & Validation** (`components/shipment/pickup-schedule-form.tsx`, `hooks/shipments/use-shipments.ts`, `api/shipments/index.ts`)
  - Integrated `POST /api/shipments/pickup-availability` to dynamically fetch valid carrier business dates (Mon–Fri only, excluding past dates).
  - Added ready time and close time inputs with validation.
- Added: **Drop-off Center Discovery** (`components/shipment/dropoff-center-list.tsx`, `hooks/locations/use-locations.ts`, `api/location/index.ts`)
  - Integrated `POST /api/locations/dropoff-centers` to search nearby FedEx sorting centers based on origin address with distance (km) and operating hours.
- Added: **Post-Creation Guidance** (`components/shipment/shipment-preparation-instructions.tsx`)
  - Added step-by-step label download, printing, package attachment, and handover instructions to payment success view (`app/app/shipments/payment-success/page.tsx`).
- Changed: **Shipment Details Management** (`app/app/shipments/[id]/page.tsx`)
  - Added fulfillment mode badge, scheduled pickup date/time details, and missed pickup warning banner with support trigger.
  - Added dynamic "View Available Drop-off Centers" action button for drop-off shipments that automatically hides once package status changes to `IN_TRANSIT` or `PICKED_UP`.

## [1.44.12] - 2026-07-19 - Update NIP Number Requirement for Customs Clearance
- Changed: **Customs Form Validation & Types** (`components/shipment/customs-form.tsx` and `types/shipping.ts`)
  - Switched the NIP number (`nipNr`) requirement from Individual (`I`) to Simplified/Business (`S`) clearance to align with backend changes.
  - Made `nipNr` mandatory for Business clearance and optional/hidden for Individual clearance.
  - Updated openapi schema spec (`openapi.json`) and developer guide (`docs/client-shipping-endpoints-guide.md`) to reflect the updated validation and payload structure.

## [1.44.11] - 2026-07-19 - Multiple Packages Support
- Added: **Multiple Packages Form block** (`components/shipment/package-form.tsx`)
  - Redesigned package details card to support Formik `FieldArray` for multiple package entries.
  - Added a global unit switch selector (Metric vs Imperial) applied to all package inputs.
  - Provided quick-select dimension/weight presets per package block and dynamic deletion controls.
- Changed: **Customs Form Lock** (`components/shipment/customs-form.tsx`)
  - Updated props to accept `packages` list and pre-populate customs declaration cards 1-to-1.
  - Pre-populated description and weight fields, leaving only tariff/HS code editable.
  - Disabled manual item addition or removal from the customs declarations list.
  - Calculated gross weight and distributed package weight and values accurately on submit.
- Changed: **Summary Drawer** (`components/shipment/summary-drawer.tsx`)
  - Refactored `SummaryDrawer` to display specifications (weight, dimensions, value, description) for all packages.
- Changed: **New Shipment Page** (`app/app/shipments/new/page.tsx`)
  - Handled rate calculation with `packages` array payload instead of single package object.
  - Updated heavy shipment modal trigger to check if any individual package exceeds the 70kg threshold.
  - Formatted final creation mutation payload using `packages` mapping.
- Changed: **Invoice Update flow & Rate selection** (`components/invoice/UpdateShipmentModal.tsx` and `components/shipping/rate-selection.tsx`)
  - Migrated legacy single `package` references to `packages` array formats to avoid API errors and compile issues.

## [1.44.10] - 2026-07-18 - Persistent Currency Switcher and PayU/EUR Validation
- Added: **Currency Switcher Component** (`components/shipment/currency-switcher.tsx`)
  - A flat, minimalist pill toggle component enabling quick currency switching between EUR and PLN.
- Changed: **Country detection store** (`store/country-store.ts` and `types/country.ts`)
  - Migrated storage engine from `sessionStorage` to `localStorage` to persist currency preferences across sessions.
  - Added an explicit `setCurrency` action to update the user's preferred currency directly.
- Changed: **Shipping Types & Estimate Utils** (`types/shipping.ts` and `app/(marketing)/shipping-estimate/utils.ts`)
  - Added support for an optional `currency` field in `ShippingEstimatePayload`, `LocalShipmentPayload`, and `InternationalShipmentPayload`.
- Changed: **New Shipment Page** (`app/app/shipments/new/page.tsx`)
  - Retrieve the active currency from the persisted `useCountryStore` and pass it to rate estimation and shipment creation endpoints.
  - Reset and re-fetch rates dynamically when the currency is changed in the switcher header action.
- Changed: **Summary Drawer** (`components/shipment/summary-drawer.tsx`)
  - Disable the PayU payment method when EUR is the selected active currency since PayU only supports PLN.
  - Auto-select Stripe when PayU is disabled due to active EUR currency.

## [1.44.9] - 2026-07-18 - Fix Shipment Duplication and Customs Validation TypeErrors
- Fixed: **Shipment Helper** (`utils/shipment-helper.ts`)
  - Added optional chaining and default values for `shipment.dimensions` and `shipment.weight` in `mapShipmentToStore` to prevent crashes when duplicating shipments lacking physical specifications.
- Fixed: **Customs Form** (`components/shipment/customs-form.tsx`)
  - Corrected validation logic to ensure `formikErrors.customsItem` is initialized as an array instead of a string before assigning nested validation errors, resolving uncaught `TypeError: Cannot create property on string` errors.
- Changed: **Duplicate Shipment Hook** (`hooks/shipments/use-duplicate-shipment.ts`)
  - Removed unused `CustomsData` import to clean up TypeScript/ESLint warnings.

## [1.44.8] - 2026-07-18 - Improve Payment Verification Error Parsing
- Changed: **Payment Verification Page** (`app/app/shipments/new/verify/page.tsx`)
  - Enhanced error parsing in `handleVerify` catch block to extract `"details"` or `"error"` properties from backend response bodies.

## [1.44.7] - 2026-07-18 - Support PayU Payment Verification Redirect
- Changed: **Payment Verification Endpoint helper** (`api/payments/index.ts`)
  - Updated `verifyPayment` to accept and forward the full query string rather than just a Stripe `session_id`.
- Changed: **Payment Verification Page** (`app/app/shipments/new/verify/page.tsx`)
  - Parse and support query parameters for both Stripe (`session_id`) and PayU (`gateway`, `shipment_id`, `order_id`).
  - Pass the entire query string to the payment verification endpoint to support both gateways.
  - Refactored component state logic and fixed various linter warnings/errors (unused vars, explicit `any` types, missing useEffect hook dependencies, and unescaped quotes).

## [1.44.6] - 2026-07-18 - Resolve userCountryCode Inconsistency
- Changed: **New Shipment Page** (`app/app/shipments/new/page.tsx`)
  - Pass `sender?.country` as the fallback/pickup country parameter to `useUserCountryCode`.
  - Consistently use resolved `countryCode` in the `handleFinalize` mutation payload instead of hardcoding `sender.country`.
- Changed: **Update Shipment Modal** (`components/invoice/UpdateShipmentModal.tsx`)
  - Pass resolved shipment pickup country code to `useUserCountryCode`.
- Changed: **User Country Code Hook & Helper** (`hooks/use-user-country-code.ts` and `utils/address-country-helper.ts`)
  - Accept `fallbackCountryCode` in the hook and helper.
  - Removed all user address checks and MissingAddressError exceptions since user address is decoupled.
  - Fall back to the pickup/sender country code if browser country detection is not allowed or not available.

## [1.44.5] - 2026-07-17 - Remove Address Verification from Shipment Creation Guard
- Changed: **Middleware Proxy** (`proxy.ts`)
  - Updated `getShipmentGuardState` to only check email verification.
  - Allowed bypass/non-blocked state on backend fetch failures to prevent lockouts.
- Changed: **Customs Form** (`components/shipment/customs-form.tsx`)
  - Updated `AccountVerificationModal` instantiation to set `requiresAddressUpdate={false}`.
  - Removed the hardcoded address verification message.

## [1.44.4] - 2026-07-16 - Nuke Address Verification Requirement
- Changed: **Verification Helpers** (`utils/verification-helpers.ts`)
  - Updated `hasApprovedAddress` to always return `true`.
  - Simplified `getVerificationStatus` and `getVerificationError` to check only email verification.
- Changed: **Account Page** (`app/app/account/page.tsx`)
  - Removed `AddressVerificationBanner` and the Address Verification section card containing `AddressVerificationSection`.
- Changed: **Shipment Creation page** (`app/app/shipments/new/page.tsx`)
  - Removed `isAddressRequiredModalOpen` state and related address block checking, keeping only email verification.
- Changed: **Middleware Proxy** (`proxy.ts`)
  - Removed address completeness checking (`hasCompleteAddress`) from the shipment creation page guard flow.

## [1.44.3] - 2026-06-13 - Reinstall corrupted Babel types dependency
- Fixed: Resolved compilation error where Babel could not find the internal `createTypeAnnotationBasedOnTypeof.js` module by reinstalling `@babel/types`.

## [1.44.2] - 2026-05-28 - Fix skipping rate estimation on domestic shipment creation
- Fixed: Resolved the issue where transitioning straight to the Service Selection step (e.g., in domestic/local shipments where the Customs step is bypassed) failed to trigger the rate estimation API request.
    - Reset the `lastFetchedEstimateSignatureRef.current` rate-estimation signature to `null` whenever rates are cleared (on component mount, inside `handlePackageSubmit`, and inside `handleCustomsSubmit`).
    - This forces a fresh estimation API request when entering the Service Selection step, preventing the empty "No services available" screen on domestic shipments.

## [1.44.1] - 2026-05-28 - Finalized Address-Based Country Override Integration
- Added: Feature flags utility `utils/feature-flags.ts` for managing feature toggles via environment variables (`ENABLED`, `AUTO`, `DISABLED`).
- Added: Address country helper `utils/address-country-helper.ts` implementing `getUserCountryCode` resolution with session-persistent diagnostic logs and custom `MissingAddressError`.
- Added: Debug utilities `utils/address-help.ts` (`runAddressHelp()`) and `utils/auth-debug.ts` (`debugAuthStore()` and `validateUserAddressComplete()`).
- Changed: React hook `hooks/use-user-country-code.ts` to consume the feature flags and address override resolution logic with browser and default fallbacks.
- Changed: `components/invoice/UpdateShipmentModal.tsx` to utilize `useUserCountryCode` so invoice updates and fresh rate calculations respect the override.
- Fixed: Resolved TypeScript duplication and type checks in `app/app/shipments/new/page.tsx` and related components.

## [1.44.0] - 2026-05-26 - Shipment Creation API Payload Fixes

- **Added:** Comprehensive PRD for Address-Based Country Override feature
  - `docs/prd/prd-address-country-override.md` - Complete feature specification
  - Defines three modes: DISABLED (default), ENABLED (strict), AUTO (recommended)
  - Documents country resolution logic and user journey
  - Includes test scenarios and rollout plan
  - Related to payload fixes below

- **Fixed:** userCountryCode now uses pickup address country instead of global user setting
  - Changed from `countryCode` (global user country) to `sender.country` (shipment pickup country)
  - Ensures correct currency/locale determination for shipments
  - Example: Domestic Poland shipments now correctly use PL instead of US

- **Fixed:** Missing invoiceId in create-shipment payload for invoice updates
  - Added `useSearchParams` hook to extract `invoiceId` from URL params
  - invoiceId is now included in payload when updating existing invoice
  - Enables proper invoice updates without creating duplicates
  - Example: `/app/shipments/new?invoiceId=inv-123` now includes invoiceId in payload

- **Added:** Supporting PRD document for shipment creation fixes
  - `docs/prd/prd-shipment-creation-fixes.md` - API payload specification
  - Documents both userCountryCode and invoiceId fixes
  - Includes before/after payload examples
  - Provides test scenarios and rollout plan

- **Changed:** `app/app/shipments/new/page.tsx` improvements
  - Extract `invoiceId` from search params early in component
  - Pass `invoiceId` to `ShipmentMutationPayload` when available
  - Use pickup address country for userCountryCode instead of global setting



- **Added:** New utility files for address-based country override feature
  - `utils/feature-flags.ts` - Centralized feature flag management for `USE_ADDRESS_COUNTRY` environment variable
  - `utils/address-country-helper.ts` - Country code resolution logic with comprehensive logging and recovery
  - `hooks/use-user-country-code.ts` - React hook to get country code (user's address or fallback to default)
  - `docs/address-based-country.md` - Feature documentation and configuration guide

- **Fixed:** Shipping estimate form missing required backend validation fields
  - Added Contact information fields (personName, phoneNumber, email) to pickup and dropoff addresses
  - Added State/Province code field to address validation schema
  - Form now pre-populates contact info from user profile (name, phone, email)
  - Form pre-fills pickup address country from `user.address.country`

- **Changed:** Shipping estimate form now uses wrapped API function
  - Replaced direct `apiClient.post("/shipping/estimate")` with wrapped `getShippingEstimate()`
  - Ensures proper address country override logic is applied
  - Improves error handling with backend validation details

- **Changed:** Updated shipment creation flow to use address country override
  - Modified `app/app/shipments/new/page.tsx` to use new `useUserCountryCode()` hook
  - Replaced deprecated `useCountryStore()` with feature-flag-aware hook
  - Currency selection now based on user's verified address country when feature enabled

- **Added:** Comprehensive fix documentation
  - `docs/SHIPPING_ESTIMATE_FIX.md` - Complete troubleshooting guide with debugging steps and common errors

- **Removed:** Debug file cleanup
  - Deleted `type-check-full.txt`

## [1.43.1] - 2026-05-10 - Address Debugging & Recovery Tools

- Added: **Comprehensive Address Debugging Tools**
  - Auth store debug utilities for inspection and validation
  - Address validation hooks and components for forms
  - Auth recovery mechanism to restore lost address data
  - Enhanced logging with session storage persistence

- Added: **Auth Debug Utilities** (`utils/auth-debug.ts`)
  - `debugAuthStore()` - Full diagnostic report with auth state, user info, address details
  - `getAuthStoreDebugInfo()` - Structured debug information object
  - `validateUserAddressComplete()` - Address completeness validation
  - `canProceedWithAddressOperation()` - Boolean validation check
  - `getUserAddressOrThrow()` - Safe address retrieval with error handling

- Added: **Auth Recovery System** (`utils/auth-recovery.ts`)
  - `fixMissingAddress()` - Auto-recover from backups and restore to store
  - `recoverMissingAddressFromBackup()` - Search localStorage for backup data
  - `backupUserAddressData()` - Create backup of user address
  - `validateAuthStoreConsistency()` - Detect sync issues
  - `printAuthStoreHealth()` - Formatted health report

- Added: **Address Validation Hook** (`hooks/shipments/useAddressValidation.ts`)
  - Comprehensive address validation with error types and action suggestions
  - Pre-flight checks before shipment operations
  - Integration with auth recovery system

- Added: **Address Validation UI Component** (`components/shipment/AddressValidationStatus.tsx`)
  - Status display with validation feedback
  - Three variants: full, compact, and debug
  - Integration with useAddressValidation hook

- Added: **Auth Store Enhancement** (`store/auth-store.ts`)
  - `ensureAddress()` action to restore lost address data
  - Prevents data loss during store updates

- Added: **Comprehensive Documentation** (5 files)
  - `docs/QUICK_START_ADDRESS_ERROR.md` - 30-second quick fix
  - `docs/DEBUG_ADDRESS_NOT_FOUND.md` - Step-by-step troubleshooting
  - `docs/DEBUGGING_TOOLS_REFERENCE.md` - Complete tool documentation
  - `docs/IMPLEMENTATION_SUMMARY_ADDRESS_DEBUG.md` - Technical overview
  - `docs/ADDRESS_DEBUG_TOOLS_INDEX.md` - Quick reference index

- Added: **Address Resolution Logging** (enhanced `utils/address-country-helper.ts`)
  - `logAddressResolution()` - Session-persistent logging
  - `printAddressResolutionLogs()` - Formatted log display
  - `getAddressResolutionDebugLogs()` - JSON export of logs
  - `clearAddressResolutionDebugLogs()` - Clear logs

- Changed: **One-Stop Diagnosis Utility** (`utils/address-help.ts`)
  - `runAddressHelp()` - 6-step complete diagnostic
  - Global window exposure: `window.__mlsAddressHelp` (dev only)
  - Runs all debug tools and provides recommended actions

## [1.42.3] - 2026-04-23 - Dashboard Currency Display

- Fixed: **Dashboard Currency Display** (`app/app/dashboard/page.tsx`)
  - Displayed currency in the dashboard to be Euros.

## [1.42.2] - 2026-04-22 - Invoice UI Data Population and Currency Formatting

- Fixed: **Invoice Receipt Population** (`app/app/invoices/[id]/page.tsx`, `components/invoice/InvoiceReceiptView.tsx`)
  - Passed current customer profile data into the invoice page so the buyer/customer section is filled from the active account.
  - Populated service description and item quantity from the shipment payload when invoice line items are missing.
  - Synthesized a fallback service row so service, description, quantity, net price, VAT, and gross render consistently.

- Fixed: **Currency Display** (`components/invoice/InvoiceReceiptView.tsx`, `components/invoice/InvoiceReceiptNew.tsx`, `components/invoice/InvoiceDetailModal.tsx`)
  - Rendered amounts with the invoice currency symbol instead of appending a plain currency code.
  - Kept PLN/EUR formatting consistent across receipt, modal, and payment-success invoice views.

- Fixed: **Invoice Address Formatting** (`utils/invoice-helpers.ts`)
  - Made address formatting tolerant of profile addresses that do not include building or apartment numbers.

## [1.42.1] - 2026-04-22 - Shipment Flow and Rate Fetch Stability

- Fixed: **Shipment Step Progression** (`app/app/shipments/new/page.tsx`)
  - Routed domestic package submissions directly to service selection.
  - Kept customs step conditional for international shipments only.
  - Updated service back-navigation to return to package for domestic flows and customs for international flows.
  - Corrected timeline and section visibility so the next step stays open instead of collapsing into a dead end.

- Fixed: **Rate Estimate Request Loop** (`app/app/shipments/new/page.tsx`)
  - Replaced the one-shot fetch guard with a payload signature check.
  - Prevented repeated `/shipments/get-shipping-estimate` calls after each successful response.
  - Preserved automatic fetching when shipment inputs actually change.

## [1.42.0] - Address Verification Implementation (Client-Side)

- Added: **Address Verification Types** (`types/auth.ts`, `types/address-verification.ts`)
  - New `AddressRequestStatus` type for tracking request states (PENDING | APPROVED | REJECTED)
  - New address metadata fields on User: `addressVerifiedAt`, `currentAddressRequestId`, `addressRequestStatus`, `addressRejectionFeedback`
  - New address verification API types: `AddressUpdateRequestPayload`, `AddressStatusResponse`, `AddressProofFilePayload`

- Added: **Address Verification API Integration** (`api/auth/index.ts`)
  - `submitAddressUpdateRequest()` - Submit address with proof file for admin review
  - `getAddressStatus()` - Fetch current active address and latest request status
  - Payload normalization for backend response shape variations

- Added: **Address Verification Hooks** (`hooks/auth/use-address-verification.ts`)
  - `useAddressVerificationStatus()` - Query hook with automatic polling when request is PENDING
  - `useSubmitAddressUpdateRequest()` - Mutation hook for submitting address update requests

- Added: **Address Verification UI Component** (`components/account/AddressVerificationSection.tsx`)
  - Display current active address with status badge (Approved/Pending/Rejected/Not Submitted)
  - Modal form for submitting address updates with proof file
  - Drag-and-drop file upload with validation (PDF, PNG, JPG, max 10MB)
  - Base64 encoding of proof files for backend transmission
  - Real-time form validation for address fields (street, city, postal code, country)
  - Error handling with field-level feedback
  - Auto-open via search params (`?openAddressVerification=1`)
  - Display of admin feedback for rejected requests

- Added: **Account Page Integration** (`app/app/account/page.tsx`)
  - New "Address Verification" card section with address update submission UI
  - Positioned after "Personal Information" section for logical flow

- Changed: **Verification Helper Logic** (`utils/verification-helpers.ts`)
  - Added `hasApprovedAddress()` to check backend approval status via `addressVerifiedAt` and `addressRequestStatus` metadata
  - Updated `getVerificationStatus()` to use approved address check instead of just completeness check
  - Enables shipment creation guard based on actual admin-approved status

- Changed: **Shipment Creation Guard** (`app/app/shipments/new/page.tsx`)
  - Added detection of `ADDRESS_REQUIRED` error from backend during shipment creation
  - When ADDRESS_REQUIRED is caught, shows verification modal with specific guidance
  - Routes "Update Address" CTA to new address verification form (`?openAddressVerification=1`)
  - Prevents infinite loops by managing modal state separately from verification status

- Fixed: **Infinite Loop in Address Verification** (`components/account/AddressVerificationSection.tsx`)
  - Separated form initialization (runs once on mount) from status update polling
  - Narrowed effect dependencies to specific data fields to prevent re-triggers during polling
  - Only updates user store when address status metadata changes (not on every refetch)

- Fixed: **Address Status Placeholder Handling** (`api/auth/index.ts`, `components/account/AddressVerificationSection.tsx`)
  - Normalized backend placeholder active address (`country: Poland` with empty street/city/zip) to be treated as no approved address.
  - Prevented "Current Active Address" from rendering country-only placeholder values while request status is pending.
  - Added manual `Check Status` action and removed automatic periodic polling from address status query.

- Fixed: **Address Status Effect + Refetch Control** (`components/account/AddressVerificationSection.tsx`, `hooks/auth/use-address-verification.ts`)
  - Stabilized `useEffect` dependency shape to resolve runtime warning about dependency array size changes.
  - Disabled automatic query refetch triggers (window focus, reconnect, interval, retries) so status refresh is user-driven.

- Changed: **Country Detection Strategy** (`store/country-store.ts`)
  - Removed external reverse-geocoding call to BigDataCloud.
  - Removed browser geolocation dependency for country detection.
  - Country is now detected from browser locale metadata only, with `EU` fallback when region is unavailable.

## [1.41.4] - 2026-04-20 - Shipping Quote Endpoint and Hero CTA Update

- Changed: **Shipping Quote API Integration** (`api/shipments/index.ts`, `hooks/shipments/use-shipments.ts`, `app/(marketing)/shipping-estimate/page.tsx`)
  - Kept `/shipments/get-shipping-estimate` for existing shipment creation and service-selection estimate flows.
  - Added a separate quote integration for marketing flow via `/shipments/get-shipping-quote`.
  - Added `useGetShippingQuote` hook and moved only the marketing shipping estimate page to the new quote endpoint.

- Changed: **Homepage Hero CTA Hierarchy** (`components/home/hero.tsx`)
  - Swapped CTA priority so **Get a Quote** is now the primary action.
  - Primary CTA now routes to `/shipping-estimate`.
  - Secondary CTA is now **Get Started** and routes to `/register`.

- Fixed: **Marketing Shipping Estimate Stability** (`app/(marketing)/shipping-estimate/page.tsx`)
  - Removed explicit `any` usage from Formik validation error mapping and replaced it with typed `FormikErrors` construction.
  - Fixed URL sync feedback loop by only calling `router.replace` when query params actually changed.

## [1.41.3] - 2026-04-18 - Remove PDF/Invoice Email Flows

- Changed: **Payments Types** (`types/payments.ts`)
  - Removed invoice-email payload types.
  - Added shipment invoice request payload/response types.

- Changed: **Payments API** (`api/payments/index.ts`)
  - Removed payment PDF download API integration.
  - Removed payment invoice email API integration.
  - Added `requestShipmentInvoice({ shipmentId })` API call for shipment invoice requests.

- Changed: **Payments Hooks** (`hooks/payments/use-payments.ts`)
  - Removed PDF download mutation hook.
  - Removed invoice-email mutation hook.
  - Added `useRequestShipmentInvoice` mutation hook.

- Changed: **Payment Success UI Flow** (`app/app/shipments/payment-success/page.tsx`, `components/invoice/InvoiceReceiptNew.tsx`)
  - Removed download/email action wiring and related handlers.
  - Replaced with shipment invoice request action.
  - Updated action labels and footer copy to reflect new behavior.

- Fixed: **TypeScript Strictness Issues** (tracking & shipping components)
  - Added null guards for optional `shipment` in `TrackingResponse` across tracking components.
  - Fixed `TrackingDetails.tsx` to use `categoryOfItem` instead of non-existent `contentsDescription` field.
  - Fixed `TrackingOverview.tsx` and `TrackingTimelineView.tsx` with proper shipment type narrowing.

## [1.41.2] - 2026-04-18 - Payment Success API Integration Refactor

- Added: **Payments Types Layer** (`types/payments.ts`)
  - Added payment-specific request/response interfaces for payment verification, invoice fetch payload, and invoice email payload.
  - Added normalized payment invoice model typing used by payment UI hooks.

- Changed: **Payments API Layer** (`api/payments/index.ts`)
  - Added `getPaymentInvoice(invoiceId)` to fetch invoice data through the shared `apiClient`.
  - Added `downloadPaymentInvoicePdf(invoiceId)` for PDF retrieval as Blob.
  - Added `sendPaymentInvoiceEmail({ invoiceId, email })` for receipt delivery.
  - Added internal response normalization for consistent UI invoice model usage.

- Added: **Payments Hooks Layer** (`hooks/payments/use-payments.ts`, `hooks/payments/index.ts`)
  - Added `usePaymentInvoice` query hook for payment-success invoice retrieval.
  - Added `useDownloadPaymentInvoicePdf` mutation hook for PDF downloads.
  - Added `useSendPaymentInvoiceEmail` mutation hook for sending receipts.
  - Added `useVerifyPayment` mutation hook for payment verification flows.

- Changed: **Payment Success Page Integration** (`app/app/shipments/payment-success/page.tsx`)
  - Replaced direct invoice/integration logic with payment-dedicated hooks.
  - Removed in-page API response transformation and direct data mapping logic.
  - Updated icon imports and lint-safe text escaping for JSX content.

## [1.41.1] - 2026-04-18 - Shipment Guard Flow Refinement

- Changed: **Middleware Guard Behavior** (`proxy.ts`)
  - Updated shipment creation guard flow to keep users on `/app/shipments/new` instead of redirecting to account.
  - Middleware now computes missing requirements (`email`, `address`, or `both`) and passes guard state via query params.
  - Added stale guard cleanup once the account is compliant.

- Changed: **Shipment Creation Blocking UX** (`app/app/shipments/new/page.tsx`)
  - Added page-level, non-dismissible verification modal shown directly on shipment page.
  - Background page remains visible but fully non-interactive while blocked.
  - Modal now conditionally shows required actions based on what is missing.

- Changed: **Account Verification Modal CTAs** (`components/shipment/account-verification-modal.tsx`, `types/verification.ts`)
  - Added separate CTA handlers for `Verify Email` and `Update Address`.
  - Added conditional checklist and messaging for missing email, missing address, or both.

- Changed: **Account Page Auto-Assist Flow** (`components/account/VerificationBanner.tsx`, `components/account/ProfileForm.tsx`)
  - Added auto-trigger for sending verification code and opening email verification modal when arriving with `openVerifyEmail=1`.
  - Added automatic profile edit mode when arriving with `focusAddress=1` for quick address updates.

- Fixed: **Address Completeness Detection** (`utils/verification-helpers.ts`)
  - Address validation now accepts both `postalCode` and legacy `zip` fields to avoid false checks.

- Changed: **Verification Navigation Target** (`hooks/shipments/useVerification.ts`)
  - Updated verification CTA route params to open the account email verification flow directly.

## [1.41.0] - 2026-04-18 - Invoice UI & Account Verification Enhancement

- Added: **Account Verification Modal** (`components/shipment/account-verification-modal.tsx`)
  - Non-dismissible modal with lock icon and verification checklist
  - Prompts users to verify email and complete address before shipment creation
  - Click-outside and Escape key are disabled (non-dismissible)
  - Primary CTA routes users to account settings page
  - Responsive design for mobile and desktop viewports
  - Animated entrance/exit with Framer Motion

- Added: **Verification Types & Interfaces** (`types/verification.ts`)
  - `VerificationStatus` interface for tracking email and address verification states
  - `VerificationError` interface for detailed error messaging
  - `AccountVerificationModalProps` interface for modal component props

- Added: **Verification Utilities** (`utils/verification-helpers.ts`)
  - `isEmailVerified()` - Check if user email is verified
  - `hasCompleteAddress()` - Validate user address completeness (street, city, postal, country)
  - `getVerificationStatus()` - Get overall verification state
  - `needsVerification()` - Determine if verification is required
  - `getVerificationError()` - Generate user-friendly error messages
  - `formatUserAddress()` - Format address for display
  - `extractUserInfoForInvoice()` - Extract name and address for invoice population

- Added: **Verification Hook** (`hooks/shipments/useVerification.ts`)
  - `useVerification()` hook for managing verification state
  - Provides real-time verification status, error details, and status change detection
  - `canProceed()` callback to check if user can proceed with shipment
  - `triggerVerification()` callback to navigate to account settings

- Added: **Form Submission Validation** (updates to `utils/form-submission-validation.ts`)
  - `hasVerificationStatusChanged()` - Detect when user completes verification

- Changed: **Customs Form Integration** (`components/shipment/customs-form.tsx`)
  - Integrated `AccountVerificationModal` component
  - Added verification status checks on component mount
  - Form is disabled (opacity-50, pointer-events-none) while modal is open
  - Modal closes automatically when verification status changes to complete
  - Submit button blocked until verification requirements are met

- Changed: **Invoice Drawer Enhanced** (`components/invoice/InvoiceDrawer.tsx`)
  - Added optional props for user data population:
    - `recipientName`: User name from profile
    - `recipientAddress`: User address from profile
    - `itemQuantity`: Count of items in shipment
    - `serviceDescription`: Auto-generated description from shipment service name
  - All props passed to `InvoiceReceiptView` for display

- Changed: **Invoice Receipt View Enhanced** (`components/invoice/InvoiceReceiptView.tsx`)
  - Added optional props for user data population
  - Recipient name populated from user profile when available
  - Recipient address populated from user profile (graceful fallback if missing)
  - Service name set to "Logistics"
  - Service description auto-generated from shipment context
  - Item quantity auto-populated from shipment data

- Added: **Invoice Data Population Utilities** (`utils/invoice-data-population.ts`)
  - Added helpers to enrich invoice display data from user and shipment context
  - Added safe fallbacks for missing recipient/address/service fields
  - Added display-oriented extraction utility for consistent invoice rendering

- Changed: **Shipment Details Page** (`app/app/shipments/[id]/page.tsx`)
  - Integrated `useAuth()` hook for user data access
  - Passes user name, address, and item quantity to `InvoiceDrawer`
  - Auto-generates service description from shipment data
  - Enables automatic invoice data population

- Fixed: **JSX Syntax Errors** in Customs Form
  - Fixed missing closing `>` on form element
  - Corrected indentation for proper JSX nesting
  - Resolved all JSX structure issues

- Fixed: **TypeScript Type Errors** in Verification Helpers
  - Cast `Address` objects to `Record<string, any>` for bracket notation access
  - Resolved index signature errors in helper functions

## [1.40.2] - 2026-04-12 - PRD for Codebase Quality Stabilization

- Added: New PRD `docs/prd/prd-codebase-quality-stabilization.md` for full lint/type/react quality hardening in currently reported lint scope.
- Added: Risk-phased remediation plan with strict validation gates:
  - `bun run lint` must pass with zero warnings and zero errors.
  - `bunx tsc --noEmit` must pass.
  - `bun run build` must pass.
  - Smoke checks for auth, shipments, invoices, and tracking must pass without runtime warnings.
- Added: Task categories covering all current rule families and in-scope files, including explicit `any` elimination policy and regression-prevention guardrails.

## [1.40.1] - 2026-04-12 - Invoice List Mapping and Payment Flow Alignment

- Fixed: Invoice list rendering with wrapped API responses
  - Normalized `/invoices/business/filter` and fallback `/invoices` responses from backend envelope format (`status/data/pagination`) into frontend `ListInvoicesResponse`.
  - Added mapper for list items (`id/date/breakdown.base`) to frontend invoice fields (`invoiceId/createdAt/totalNetAmount/totalGrossAmount`).
  - Restored invoice visibility in both the invoices table and invoice sidebar navigation.
- Changed: Invoice page table readability and consistency
  - Enforced light-surface styles for invoices layout and table cards to prevent dark unreadable combinations.
  - Standardized border radii and improved contrast for headers, rows, and pagination controls.
- Fixed: Carrier masking in user-facing invoice views
  - Applied carrier display transformation in invoice receipt line items so strings like "FedEx International ..." render as "MLS International ...".
  - Updated shipment invoice drawer to pass display-transformed invoice data.
- Fixed: Invoice totals normalization in receipt drawer
  - Added robust fallbacks for amount fields across API variants (`base/basePrice`, `tax/taxAmount`, `total/totalAmount`).
  - Corrected net and total values when older/newer invoice payload shapes are returned.
- Changed: Shipment details payment behavior
  - Removed standalone "Complete Payment" action from shipment status banner.
  - Payment is now driven by invoice status and invoice actions (View Invoice -> Pay Now/Update).

## [1.40.0] - 2026-04-11 - Invoice Receipt UI

- Added: **Receipt-Style Invoice View** (`InvoiceReceiptView.tsx`)
  - Premium receipt-style layout with invoice header, seller/buyer info, line items table, tax breakdown, and gross total
  - Shared component used by both the dedicated invoice page and the invoice side drawer
  - Supports condensed mode for drawer views and full mode for the dedicated page
  - Integrated Pay Now, Download PDF, and Send via Email action buttons
  - PDF generation polling via `usePdfStatus` hook with retry logic
- Added: **Expiration Countdown Timer** (`ExpirationCountdown.tsx`)
  - Live countdown updating every second with three visual states:
    - **Active** (>24h): Calm blue banner
    - **Expiring Soon** (<24h): Amber/warning banner with urgency
    - **Expired** (0): Red banner with "Update Shipment" CTA
  - Two layout variants: `banner` (full-width top bar) and `inline` (compact near Pay button)
- Added: **Invoice Side Drawer** (`InvoiceDrawer.tsx`)
  - Slides in from right via framer-motion animation
  - Shows condensed InvoiceReceiptView with all actions
  - "View Full Invoice" footer link navigates to dedicated page
  - Triggered from "Open Invoice" button on shipment details page
- Added: **Update Shipment Modal** (`UpdateShipmentModal.tsx`)
  - Inline rate-picker modal for PENDING/EXPIRED invoices
  - Fetches fresh rates from original shipment data
  - Payment method selector (Stripe/PayU) with country-aware defaults
  - Sends update payload with `shipmentId` + `invoiceId` to trigger server UPDATE flow
- Changed: **Invoice Detail Page** (`app/app/invoices/[id]/page.tsx`)
  - Complete rewrite using `InvoiceReceiptView` instead of legacy `InvoiceSummary`
  - Integrated `UpdateShipmentModal` for inline rate updates
  - Premium loading skeleton and error state with branded styling
- Changed: **Shipment Details Page** (`app/app/shipments/[id]/page.tsx`)
  - InvoiceCard click now opens `InvoiceDrawer` instead of navigating away
  - Added "Open Invoice" button below InvoiceCard
  - Integrated `InvoiceDrawer` and `UpdateShipmentModal` overlay components
  - Update flow redirects to refreshed invoice page on success
- Changed: Component exports updated in `components/invoice/index.ts`

## [1.39.1] - 2026-04-09 - Invoice Pages and Shipment Integration

- Changed: Shipment Creation redirect updates
  - Updated the application so that after shipment creation, the user is redirected to the invoice details page (`/app/invoices/[id]`) instead of immediately going to the payment options. This honors the invoice preview flow before payment, where users can choose to 'Pay', 'Download PDF' or 'Email Invoice'.

- Added: Complete invoice pages and routes
  - `/app/invoices` - List page with pagination, filtering (All, Pending, Paid, Expired), and sorting
  - `/app/invoices/[id]` - Detail page showing full invoice with all sections and actions
  - `/app/shipments/payment-success` - Post-payment success page with InvoiceReceipt and next steps
- Added: Invoice card integration to shipment details
  - Invoice card now appears in shipment details sidebar when invoice exists
  - Clickable invoice card opens full invoice detail page
  - Quick action buttons (download, email, update, pay) in card
- Added: Update invoice flow hook
  - `useInvoiceUpdateFlow.ts`: Detects `?invoiceId={id}&shipmentId={sid}` params
  - Automatically fetches original shipment and invoice data for editing
  - Enables form pre-population for invoice updates
- Changed: Shipment details page
  - Added InvoiceCard component to sidebar
  - Added router import for navigation to invoice pages
  - Integrated invoice-related actions
- Fixed: Component exports
  - Updated `components/invoice/index.ts` to export all new components
  - Updated `hooks/invoices/index.ts` to export new hooks

## [1.39.0] - 2026-03-24 - Invoice Management System Client Implementation

- Added: Complete invoice management UI components library
  - `InvoiceStatusBadge.tsx`: Status display with color-coded badges (Pending→Yellow, Expired→Red, Paid→Green)
  - `InvoiceActionsNew.tsx`: Action buttons for download, email, update, and payment with PDF polling
  - `InvoiceCardNew.tsx`: Compact inline invoice card for shipment details view
  - `InvoiceSummaryNew.tsx`: Full invoice details modal/page with buyer/seller info, line items, and totals
  - `InvoiceReceiptNew.tsx`: Post-payment confirmation with transaction details
  - `InvoicesListNew.tsx`: Paginated invoice list with status filtering, sorting, and bulk actions
- Added: PDF status polling hook
  - `hooks/invoices/usePdfStatus.ts`: Smart polling with exponential backoff for async PDF generation (max 10 retries)
- Added: Comprehensive invoice utility functions
  - `utils/invoice-helpers.ts`: 23+ helpers for formatting, validation, and business logic (23% tax rate, PLN currency)
- Added: Enhanced invoice type definitions
  - `types/invoice.ts`: New interfaces for `PdfGenerationStatus`, `InvoiceQuickInfo`, `CreateShipmentResponse`, `PdfStatusResponse`
- Changed: Invoice data flow alignment
  - Updated types to distinguish between server-side `pdfGenerationStatus` flag and actual `pdfDownloadUrl`
  - Clarified async PDF generation: backend generates, client polls via GET `/api/invoices/{id}/pdf`
- Fixed: Payment link handling
  - Filters active payment links from `invoice.paymentLinks` array
  - Shows expiration countdown with formatting (e.g., "Expires in 1 hour 23 minutes")

## [1.38.2] - 2026-03-23 - Shipping Estimate Customs Fine-tuning

- Changed: Package Details Enhancements
  - Made "Declared Value" strictly required (must be > 0) when the shipment route is international.
  - Dynamically updates the displayed currency (PLN vs EUR) based on the user's detected country code.
- Changed: Intelligent Defaults for Customs
  - The Customs Form now automatically extracts the `sender.name` from the pick-up details and splits it cleanly into `First Name` and `Last Name`.
  - Automatically imports the total package weight into the "Total Gross Weight" field to eliminate manual re-entry.

## [1.38.1] - 2026-03-23 - Shipping Estimate Customs UX Improvements

- Changed: Unified Package and Customs Data Flow
  - Streamlined `CustomsForm.tsx` by removing redundant inputs for item weight, value, and quantity.
  - Automatically derives and evenly splits `weight` and `value` proportionally across declared customs items based on the data entered in the `Package Details` step.
  - Pre-fills `nameEn` (Item Description) globally and reuses it for the required `namePl` in the background payload.
- Changed: Shipment Timeline & Buttons Optimization
  - Promoted "Customs Details" from a fractional step (3.5) to a full step (4), making "Service Selection" step 5.
  - Made the `Package Details` submit button label dynamic: displays "Customs Details" for international shipments to properly indicate the next step, while remaining "Calculate Rates" for domestic.
  - Changed the `Customs Details` submit button to "Calculate Rates" reflecting its position right before rate fetching.

## [1.38.0] - 2026-03-23 - Shipping Estimate Customs Integration

- Added: Strict Customs Information Flow for International Shipments
  - Created `<CustomsForm />` to explicitly collect standard `CustomsData` (`customsType`, `nipNr`, item `tariffCode`, etc.).
  - Added conditional rendering of "Customs Details" step in the new shipment `VerticalTimeline` when pickup country deviates from dropoff country.
  - Implemented Business (Simplified) and Individual clearance entity tabs mapped to strict logic.
- Changed: Payload & API Enhancements
  - Upgraded payload utility `getEstimatePayload()` to append nested `customs` properties conditionally for international costs.
  - Retained lightweight quoting mechanism by bypassing customs declarations for domestic shipments.
- Added: User Settings Persistence
  - Extended `User` schema and `ProfileForm` to include `defaultCustomsType` (Business/Individual) for future defaults.

## [1.37.0] - 2026-02-28 - Payment Gateway Selection for Checkout

- Added: Preferred Payment Method UI
  - Introduced an interactive payment selector allowing users to choose between Stripe (Credit/Debit Card) and PayU.
  - Automatically recommends "PayU" for Polish users (`PL` origin/user profile) and "Stripe" for international users.
  - Payment method state seamlessly integrates into the shipment payload.
- Changed: Shipment Creation Payload Upgrades
  - Extended `CreateShipmentPayload`, `LocalShipmentPayload`, and `InternationalShipmentPayload` types to include the `preferredPaymentOption` property.
  - The API submission (`getPayload` and `createShipment`) incorporates the selected intent natively.
- Fixed: Payment Reliability & UI Polish
  - Persisted the gateway returned by the API (`paymentGateway`) into localStorage ensuring verification flows work effortlessly upon user return.
  - Cleaned up React hooks violations caused by synchronous effect updates in the summary form.

## [1.36.0] - 2026-02-25 - Shipment Creation Payload Update

- Changed: Shipment Creation Payload Requirements
  - Renamed `carrierName` to `carrierSlug` across all shipment creation flows and types.
  - Standardized on lowercase slugs (e.g., "fedex", "mls") for better backend compatibility.
  - Fixed: Carrier slug manipulation where spaces were being preserved instead of using the provided slug from rates (e.g., "dhl-ecommerce" was becoming "dhl ecommerce").
  - Fixed: Branding logic where data transformation was incorrectly overwriting original carrier data in payloads; moved transformation to a UI-only layer (`transformedRates`, `displaySelectedRate`) while strictly retaining raw identifiers for backend submissions.
  - Updated `CreateShipmentPayload`, `LocalShipmentPayload`, and `InternationalShipmentPayload` interfaces.
- Fixed: Payment Verification Reliability
  - Ensured consistent carrier slug usage in `SummaryPage` and `NewShipmentPage` to resolve "Carrier not found" errors during payment initialization.
- Fixed: Shipment Details Runtime Error
  - Resolved `TypeError: Cannot read properties of null (reading 'trackingNumber')` in the Shipment Details page by adding a safety check for the existence of tracking data.
- Changed: Compact Verify Page UI
  - Reduced excessive vertical padding and removed redundant `min-h-screen` containers on the payment verification page.
  - Optimized card dimensions and internal padding for a more streamlined appearance during verifying, success, and failure states.

- Fixed: Redundant API Calls
  - Unified shipping estimate logic in `NewShipmentPage` to prevent double calls. Fetching is now centrally managed by a `useEffect` triggered by section transitions and data resets.
- Fixed: Authentication Stability & Network Errors
  - Added initialization guards to `AppLayout` to prevent race conditions during auth checks.
  - Improved error handling for `Network Error` with descriptive troubleshooting logs.
  - Optimized local API connectivity by switching `localhost` to `127.0.0.1` in environment configuration.

## [1.35.0] - 2026-02-20 - Location Permission Enforcement & Address Autocomplete Fixes

- Added: Strict Location Permission Requirement
  - Implemented `useLocationPermission` custom hook for tracking Geolocation and Permissions API states.
  - Created `LocationPermissionOverlay` component to provide clear instructions and retry logic for blocked location access.
  - Integrated mandatory location checks into the "Create Shipment" flow to ensure accurate regional service availability.
- Added: Enhanced City Selection Flexibility
  - Updated the `Select` component with `allowCustom` support.
  - Users can now manually enter city names if they are not provided in the standard autocomplete suggestions.
- Changed: Resilient Address Autocomplete Parsing
  - Refactored `handlePlaceSelect` in `AddressFields` to systematically extract street and city data from the `formatted_address` string when structured Google Places data is missing.
- Removed: IP-Based Location Tracking
  - Eliminated all legacy IP-detecting logic (`ipInfo`, etc.) from `country-store.ts`.
  - Migrated the application to use the Browser Geolocation API exclusively for device-level location accuracy.
- Fixed: Code Quality & Type Safety
  - Resolved multiple ESLint and TypeScript issues across location hooks, UI overlays, and address form components.
  - Fixed sync `setState` violations in `useEffect` and unescaped entity warnings.

## [1.34.3] - 2026-02-14 - Development Environment Stability

- Fixed: Development Server Hangs
  - Resolved an issue where the development server would hang indefinitely or fail to compile due to zombie Node.js/Bun processes.
  - Added comprehensive troubleshooting documentation at `docs/dev-server-troubleshooting.md`.
  - Established a clear protocol for clearing stuck processes (`pkill -f "bun|node|next"`) to restore the dev environment.

## [1.34.2] - 2026-02-14 - Fix Hydration Error in Phone Input

- Fixed: Hydration Mismatch in `PhoneInputComponent`
  - Replaced `styled-jsx` global styles with a standard CSS file import.
  - Resolved server/client class name mismatches caused by dynamic class generation.
  - Validated fix with `bunx tsc --noEmit` and lint checks.

## [1.34.1] - 2026-02-13 - API Authentication Fixes

- Fixed: Google Places API Authentication
  - Renamed `MLS_KEY` to `NEXT_PUBLIC_MLS_KEY` in `.env.local` to correctly expose the key to the client-side application.
  - Added request interceptor logic in `api/index.ts` to automatically inject the `X-MLS-Key` header when the key is present.
  - This ensures guest users can access location autosuggest services without 401 Unauthorized errors.

## [1.34.0] - 2026-02-12 - Shipping Estimate Enhancements & Pickup Contact Fields

- Added: Pickup Contact Fields in Shipping Estimate
  - Added mandatory Email and Phone Number fields to the Pick-up Details section.
  - Integrated `PhoneInput` component for robust phone number capture.
  - Implemented automatic pre-population of contact fields for authenticated users.
  - Updated `ShippingEstimatePayload` to include contact information for pickup.
- Added: Enhanced Rate Error Handling
  - Implemented a user-friendly "No Rates Found" state in the Quote Summary.
  - Added display of carrier-specific error details to help users troubleshoot address issues.
  - Added "Review Addresses" CTA to guide users back to the form when errors occur.
- Fixed: Restored missing address fields (Street, Country, State, City, Zip) that were accidentally removed during form updates.
- Changed: Schema & Type Safety
  - Refactored `shippingFormSchema` to include strict validation for new contact fields.
  - Updated `ShippingEstimateResponse` and `Rate` types to support error reporting.

## [1.33.0] - 2026-02-10 - Google Places Autocomplete & Street-First Layout for search friendly.

- Added: Google Places Autocomplete Integration
  - Integrated Google Places Autocomplete into all address forms (Origin, Destination, Shipping Estimate).
  - Implemented debounced search (300ms) to optimize API calls.
  - Added automatic population of City, State, Country, and Zip Code upon address selection.
  - Ensured all auto-populated fields remain editable for manual adjustments.
  - Implemented `sessiontoken` logic using `uuid` v4 for billing optimization.
- Added: Reusable `LocationAutocomplete` Component
  - Created a custom input component with high-contrast suggestions and minimalist design.
  - Built-in debounce and click-outside handling.
- Added: API & React Query Integration
  - Added `getAutocomplete` and `getPlaceDetails` to `api/location/index.ts`.
  - Created `useAutocomplete` and `usePlaceDetails` hooks.
  - Added reusable `useDebounce` hook.
- Changed: Street-First Address Layout
  - Rearranged `AddressFields` component to place "Street Address" at the top of all forms.
  - Standardized visual hierarchy for better accessibility and user experience.

## [1.32.0] - 2026-02-09 - Shipping Estimate Redirect

- Changed: 'Book Now' button on Shipping Estimate page
  - Replaced "Coming Soon" toast message with a redirect to the registration page (`/register`).
  - This allows users to immediately start the shipment process after getting a quote.

## [1.31.0] - 2026-02-09 - Address Form City Fallback

- Added: City Fallback Logic in `AddressFields`
  - Implemented automatic detection of empty city responses for selected states.
  - Added logic to automatically populate the city field with the state name when no cities are available.
  - Switched the city dropdown to a manual text input when cities are missing, allowing for manual entry.
  - Preserved standard dropdown behavior for regions with available city data.

## [1.30.0] - 2026-02-09 - API Base URL Configuration

- Changed: API Base URL Configuration
  - Updated `api/index.ts` to use `NEXT_PUBLIC_BASE_URL` environment variable for API base URL.
  - This allows for flexible API URL configuration without code changes.

### [1.29.0] - 2026-02-08 - Heavy Shipment Handling & Region Toggle

- Added: Heavy Shipment Modal (70kg+ threshold)
  - Created `HeavyShipmentModal` component displaying contact information for heavy freight services.
  - Integrated modal into Shipping Estimate page (`/shipping-estimate`).
  - Integrated modal into Shipment Creation flow (`/app/shipments/new`).
  - Modal triggers automatically when package weight is 70kg or above.
  - Displays information about FTL, LTL, Port Load, Groupage, and Door-to-Door freight.
  - Includes WhatsApp, phone, and email contact CTAs.
- Added: Heavy Freight Section on Homepage
  - Created `HeavyFreightSection` component for marketing homepage.
  - Added interactive `HeavyFreightShowcase` with animated weight counter and service selector.
  - Section placed after "How It Works" to highlight heavy cargo services.
- Added: Header Region Toggle
  - Created `HeaderCountrySelector` component showing only flag icon (🇵🇱/🌍) in header.
  - Dropdown reveals full region names ("Poland" / "International") with currency info.
  - Integrated into both desktop header navigation and mobile menu.

### [1.28.0] - 2026-02-07 - Production Finalization

- Changed: Phone Verification is Now Optional
  - Users can now create shipments after email verification only.
  - Removed `is_phone_verified` enforcement from `AddressForm` in shipment creation.
  - Updated `VerificationBanner.tsx` to only display when email is unverified.
  - Phone verification remains available as an optional feature in the user profile.
- Added: Policy Pages
  - Created `/terms` (Terms and Conditions) page with placeholder content.
  - Created `/privacy` (Privacy Policy) page with placeholder content.
  - Created `/cookies` (Cookie Policy) page with placeholder content.
  - Added a "Legal" section to the footer with links to all policy pages.
- Fixed: UI and Layout Improvements
  - `ActionMenu.tsx`: Changed width from fixed `w-48` to auto-sizing (`min-w-max`) and ensured left-aligned, single-line text.
  - `Header.tsx`: Mobile navigation now hides the "Login" button when user is authenticated.
  - `ShipmentHistoryPage`: Removed `overflow-hidden` from container to prevent ActionMenu dropdown from being clipped.
- Fixed: Next.js 16 Build Compatibility
  - Wrapped `useSearchParams()` in Suspense boundary on `/shipping-estimate` page.
  - Added loading skeleton component for better UX during hydration.
- **Details**:
  - Updated task documentation and PRD for production finalization.
  - Verified all changes pass TypeScript type checking (`bunx tsc --noEmit`) and production build (`bun run build`).

### [1.27.0] - 2026-02-03 - Phone Verification & Dual Login

- Added: Dual Login Support
  - Updated login form to accept either Email or Phone Number as a single identifier.
- Added: Mandatory Phone Number for Registration
  - Integrated `PhoneInputComponent` into the registration flow.
  - Enhanced `RegisterData` types to require a phone number.
- Added: SMS OTP Verification Flow
  - Implemented `VerifyPhoneModal` with a 6-digit OTP entry and resend cooldown.
  - Added `sendPhoneOTP` and `verifyPhoneOTP` API functions and hooks.
- Added: Global Verification Interceptor
  - Created `VerificationProvider` to manage global verification triggers.
  - Configured API interceptor to automatically open the verification modal on 403 "Verification Required" errors.
- Added: Shipment Creation Restrictions
  - Updated `AddressForm` to disable shipment creation for unverified accounts, providing clear UI feedback.
- Changed: Enhanced Verification Banner
  - Refactored `VerificationBanner` to handle both email and phone verification status simultaneously.

### [1.26.0] - 2026-02-03 - Phone Input Standards & Cross-Field Validation

- Added: Universal `PhoneInput` Component
  - Integrated `react-phone-input-2` with custom flat design styling.
  - Implemented searchable country flag dropdown using project-standard HSL colors.
  - Standardized phone number input behavior to include automatic country code selection.
- Changed: Enhanced `AddressForm` Validation
  - Implemented cross-field validation rule: selected phone country code must match the address country.
  - Added hidden `phoneCountry` state tracking for robust ISO-level validation via Zod `.refine`.
  - Replaced standard phone number input with the new universal component in the shipment creation flow.
- Changed: `PhoneInput` UX Refinements
  - **Scrollable Dropdown**: Optimized the country list with a fixed max-height and auto-scroll for better navigation.
  - **Minimalist Search**: Removed unnecessary search icons and expanded the layout to a full-width, clean search bar.
  - **Typing Support**: Fixed input focus and cursor management to allow seamless manual typing and number editing.
- **Details**:
  - Ensured no gradients and solid color usage in the `PhoneInput` dropdown to maintain project aesthetics.
  - Passed all TypeScript and ESLint checks for the new implementation.

### [1.25.0] - 2026-02-03 - Global Location Services & Shipping Estimate Refactor

- Added: Unified `AddressFields` Component
  - Created a single, reusable component for Country, State, City, Zip Code, and Street Address.
  - Replaced legacy `LocationSelector` with this new, comprehensive component.
  - Implemented searchable dropdowns (via `Select` component) for all location levels.
  - Replaced emojis with professional icons (FaGlobe, FaMapLocationDot, FaCity).
- Added: Enhanced Shipping Estimate Flow
  - Integrated `postalCode` (Zip Code) and `street` fields into the marketing estimate page.
  - Replaced legacy local/import/export modes with a unified global pickup/dropoff selector.
  - Added URL state persistence for all form values including newly added fields.
- Fixed: "Invalid input: expected string, received undefined" validation error
  - Migrated validation logic on Shipping Estimate, Login, and Register forms to manual Zod validation for robust error handling.
  - Ensured all required fields have explicit default values.
- Changed: Refactored Dashboard Shipment Creation
  - Migrated `AddressForm` to use the unified `AddressFields` component.
  - Enabled searchableDropdown functionality for Country, State, and City in the shipment wizard for improved UX.
  - Restored original section-based layout (Contact Person, Physical Address) in `AddressForm.tsx`.

- Removed: Legacy location handling
  - Deleted `components/shipping/location-selector.tsx`.
  - Deleted legacy JSON-based location data files.

  - Standardized `getEstimatePayload` utility for consistent payload construction across the app.
  - Updated `NewShipmentPage` and `ServicePage` to support the new nested location structure.

- Removed: Legacy Location Data
  - Deleted `lib/countries.json` and `lib/countries.iso.json` in favor of the dynamic API.
- Fixed: TypeScript Build Reliability
  - Resolved all type errors related to nested object access and payload interfaces.
- **Details**:
  - Enforced strict 4-step API integration process for the new location selectors.
  - Verified cross-page compatibility for shipping estimates in both marketing and application sections.

- Added: Country-Based Currency Detection & Display
  - **Updated**: Switched from IP-based detection to **Browser Geolocation API** for higher accuracy
  - **Enhanced**: Service Selection now displays formatted price with symbol AND ISO code (e.g., `1 498,95 zł PLN`)
  - Created `useCountryStore` Zustand store with sessionStorage persistence for currency preferences
  - Poland (PL) users see Polish Złoty (zł) formatting, all others see Euro (€)
  - Added `CountryDetector` component to root layout for automatic detection on page load
- Added: Currency Formatting Utility (`utils/currency-formatter.ts`)
  - `formatCurrency()` with locale-aware formatting (Polish: symbol after, Euro: symbol before)
  - `formatCurrencyCompact()` for compact display without trailing decimals on whole numbers
  - `getCurrencyForCountry()` helper for currency determination
- Changed: Homepage Hero Section Updates
  - Primary CTA changed from "Get a Quote →" to "Get Started →" linking to `/register`
  - Card 1 (Shipment Tracking) buttons now link to `/track-shipment`
  - Card 2 (Delivery Quote) displays dynamic currency based on user's detected country
  - Card 3 (International Shipping) buttons link to `/shipping-estimate` and `/about`
  - Marked hero component as client component for dynamic rendering
- Changed: Interactive Showcases & Components
  - Updated `QuoteEstimatorShowcase`, `ShipmentShowcase`, `ReceiptShowcase`, and `SimplifiedLogisticsShowcase` to use dynamic currency formatting
  - Implemented multiplier logic (4x) for PLN pricing in showcases to maintain realistic values
- Changed: Shipping Estimate Integration
  - Integrated `useCountryStore` to pass `userCountryCode` to API for currency-aware pricing
  - Updated rate display to use locale-formatted currency via `formatCurrency()`
  - Updated `ShippingEstimatePayload` type to include optional `userCountryCode`
- **Details**:
  - Removed server-side IP detection route (`/api/geo/detect`) in favor of client-side geolocation
  - Edge runtime used for geo detection API for optimal performance (Deprecated)
  - Fallback to EUR if country detection fails or permission denied

### [1.23.0] - 2026-01-19 - Custom 404 Page

- Added: Unified Custom 404 Page
  - Implemented "Lost Shipment" theme with truck animation.
  - Context-aware navigation: Redirects to Dashboard if in App, or Home if on Marketing site.
  - Interactive Tracking: Users can search for a shipment directly from the 404 page.
- **Details**:
  - Created shared `NotFoundView` component for consistent UI.
  - Configured specific `not-found.tsx` handlers for Global, App, and Marketing routes.

### [1.22.0] - 2026-01-18 - URL Tracking & Unpaid Redirect

- Added: URL-based Tracking
  - Support for direct tracking via URL: `/track-shipment/[tracking_id]`
  - Auto-tracks the shipment on page load.
- Added: Authentication & Unpaid Redirection
  - **Authenticated Users**: Auto-redirected from public tracking to the comprehensive dashboard view (`/app/shipments/[id]`) if logged in.
  - **Unpaid Shipments**: Improved "CREATED" status handling. Now displays a clear "Payment Required" card with a "Log in to Pay" button instead of a generic tracking error.
  - **Redirect Logic**: Login form now supports a `redirect` query parameter to return users to their intended destination after login.
  - **Download Label**: Added a button to download the shipment label on the shipment details page (authenticated view).
- **Details**:
  - **Middleware**: Updated `proxy.ts` with regex support to intercept `/track-shipment/[id]` and redirect authenticated users server-side.
  - **Error Handling**: Patched `trackShipment` pages to catch `status: "CREATED"` in both error responses (4xx) and successful responses (200 OK) to render the "Payment Required" UI.
  - **Consistency**: Applied authenticated redirection logic to both the direct URL access and the manual search form.
  - Implemented `TrackShipmentByIdPage` with `useAuthStore` check.
  - Enhanced `PublicTrackingResult` to handle `CREATED` status.
  - Updated `LoginForm` to handle `redirect` param.

### [1.21.0] - 2026-01-18 - Continue to Pay Feature & Tracking Enhancements

- Added: "Continue to Pay" Functionality
  - Implemented logic to allow users to pay for shipments that are in `CREATED` status.
  - Added "Complete Payment" button to the Tracking Page for untracked (unpaid) shipments.
  - Integrated `get-shipment` retrieval in the Tracking Page to resolve Shipment IDs for untracked shipments, ensuring payment flow works even with minimal tracking data.
  - Added proper loading states and user feedback during the payment resolution and redirection process.
- **Details**:
  - Leveraged `getShipment` API to robustly handle missing IDs in tracking responses.
  - Updated `TrackShipmentPage` to fallback to ID resolution when necessary.

### [1.20.0] - 2026-01-18 - Shipment Tracking & List Improvements

- Added: "Payment Required" Prompt for Unpaid Shipments
  - Implemented specific handling for `CREATED` shipments in the Tracking page.
  - Replaced misleading "Tracking Unavailable" errors with a clear call-to-action to pay for the shipment.
  - Hides standard tracking timeline until payment is completed to avoid confusion.
- Added: Enhanced Shipment List Actions
  - Replaced the single "Duplicate Shipment" button with a sleek "Three Dots" context menu.
  - **New Actions**:
    - **View Shipment**: Quick navigation to details.
    - **Copy Tracking Number**: One-click clipboard copy.
    - **Duplicate Shipment**: Existing functionality moved to menu to prevent accidental clicks.
  - Implemented reusable `ActionMenu` component with smooth framer-motion animations.
- **Details**:
  - Improved UX for new users who track shipments immediately after creation.
  - Reduced UI clutter on the shipment list.
  - Verified logic ensuring correct status handling across the application.

### [1.19.0] - 2026-01-17 - Authentication Redirect Implementation

- Added: Middleware-Based Authentication Redirect
  - Implemented `proxy.ts` (formerly `middleware.ts`) to intercept requests to auth pages (`/login`, `/register`, `/forgot-password`).
  - Automatically redirects authenticated users (with valid `mls_access_token`) to the Dashboard (`/app/dashboard`).
  - Improves user experience by preventing redundant login attempts.
- Changed: Middleware Architecture to "Proxy"
  - Migrated `middleware.ts` to `proxy.ts` to align with Next.js 16 conventions and deprecation warnings.
  - Renamed exported function from `middleware` to `proxy`.
- **Details**:
  - Used Edge Runtime for zero-latency redirects.
  - Configured matcher to strictly exclude API, static files, and Next.js internals for performance.
  - Verified stability of backend connections during implementation.

### [1.18.0] - 2026-01-16 - Unauthenticated Tracking Page & Privacy Enhancements

- Added: Public Tracking Page (`/track-shipment`)
  - Implemented a dedicated marketing tracking page accessible to all users.
  - Designed a high-impact Hero section with a prominent tracking ID search bar.
  - Integrated `PublicTrackingResult` component for privacy-focused data display.
- Added: Privacy & Security Logic
  - **Data Filtering**: strict stripping of sensitive data (exact addresses, contact info, documents) for unauthenticated users.
  - **Guard Clauses**: Robust handling of missing or malformed tracking data to prevent runtime crashes.
- Added: Navigation Updates
  - Added "Track Shipment" link to the Marketing Footer for easy access.
- Fixed: Runtime Stability
  - Resolved `TypeError` crash in tracking results by implementing safe data access patterns.
  - Added formatted date/time display (e.g., "May 19, 2023 at 7:03 PM") for better user readability.
- **Details**:
  - Reused existing `trackShipment` API with frontend-side privacy transformation.
  - Aligned UI with the "Momentum Blue" marketing aesthetic.

### [1.17.0] - 2026-01-16 - Enhanced Shipment Status Handling & Form Refinements

- Added: "Complete Payment" workflow for Created Shipments
  - Implemented logic to handle `CREATED` (unpaid) shipments in the details view.
  - Added a prominent status banner for unpaid shipments with a "Complete Payment" action.
  - Reused the duplication logic to facilitate seamless payment completion for these shipments.
- Added: Enhanced Status Feedback
  - Added specific status banners for `FAILED` and `CANCELLED` shipments in the details page.
  - Implemented specific error messaging for `FAILED` shipments in the Tracking page (`/track`) to guide users to support.
- Changed: Refined Form & State Management
  - **Removed Email**: Eliminated email fields from `AddressForm` and logic as per user feedback.
  - **Duplication Logic**: switched to URL-based (`?source=duplicate`) state preservation to correctly handle resets vs. persistence on page load.
  - **Strict State Clearing**: Shipment form data now clears immediately upon reload or navigation to ensure a clean slate for new users.
- Changed: Shipment Visibility Rules
  - Hiding tracking history timeline for `CREATED`, `FAILED`, or `CANCELLED` shipments to prevent misleading empty states.
  - Hiding tracking number display and copy actions for `FAILED` and `CANCELLED` shipments in the history list.
- **Details**:
  - Validated that `source=duplicate` param is automatically cleaned from URL after mounting.
  - ensured `AddressForm` Zod schemas and Formik initial values no longer require email.
  - Verified correct status banners appear for all non-standard shipment states.

### [1.16.0] - 2026-01-16 - Mobile Experience & Shipment Flow Enhancements

- Added: Mobile-First Navigation System
  - Implemented `MobileHeader` with brand logo and hamburger menu toggle.
  - Updated `SidebarNav` to support a "push" effect overlay on mobile devices.
  - Added backdrop and scroll locking for improved mobile drawer UX.
- Changed: Optimized Shipment Creation & Payment Flow
  - Integrated `createShipment` API in `NewShipmentPage` to initialize real shipments.
  - Implemented automatic redirection to Stripe secure checkout upon shipment creation.
  - Added high-fidelity loading states to the "Create Shipment" finalize button.
- Changed: Layout & Branding Refinement
  - Optimized mobile layout with ultra-minimal horizontal padding (8px / `px-2`).
  - Removed redundant company logos from Login and Register marketing pages for a cleaner aesthetic.
- Fixed: Design System Consistency
  - Enhanced `Button` component with built-in `isLoading` support and spin animations.
  - Standardized shipment creation payload to align with Stripe and backend requirements.
- **Details**:
  - Validated push-to-side behavior for mobile sidebar.
  - Confirmed immediate redirect flow to Stripe using the provided `checkoutUrl`.
  - Passed all TypeScript compiler checks using `bunx tsc --noEmit`.

### [1.15.1] - 2026-01-16 - Shipping Estimate Payload & Customs Refinement

- Fixed: Package Preview & Persistence Bugs
  - Resolved auto-submission regression where the package section would close immediately upon opening. Separated real-time store synchronization from section completion logic.
  - Updated `addPackage` in `shipment-store.ts` to perform an upsert (update if ID exists) instead of a simple append.
  - Added `updatePackage` action for explicit non-transitional store updates.
  - Implemented real-time store updates in `PackageForm` via `onSync` to ensure previews stay in sync without jumping sections.
  - Improved preset detection in `PackageForm` to correctly identify active presets when editing.
  - Fixed decimal dot stripping by restoring native change handling with numeric coercion.
- Changed: Standardized Shipping Estimate Payload
  - Simplified the `ShippingEstimatePayload` structure to strictly match API requirements (removed `customs` and `contact` data).
- Fixed: Customs Handling for Local vs International
  - Implemented conditional logic to remove the `customs` object from payloads for local shipments (same country) during creation.
- Added: Centralized Payload Helpers
  - Created `getEstimatePayload` and `checkIfInternational` utilities in `shipping-estimate/utils.ts` for consistent payload construction across the app.
  - Updated `NewShipmentPage`, `ServicePage`, and `ShippingEstimatePage` to use the standardized helpers.
- Changed: Type Safety Improvements
  - Updated `ShippingEstimatePayload` interface in `@/types/shipping.ts` to reflect the optional nature of customs for estimates.
  - Refined `getPayload` in `utils.ts` to strictly enforce the absence of customs for local shipment creation.
- **Details**:
  - Verified that local shipments no longer send unnecessary customs data to the API.
  - Confirmed that international shipments correctly include mandatory customs declarations for accurate rate calculation and shipment creation.
  - Passed all TypeScript compiler checks using `bunx tsc --noEmit`.

### [1.15.0] - 2026-01-16 - Quick Shipment Page Redesign

- Added: Single-Page Stacked Layout
  - Replaced multi-page navigation with a vertically stacked section design.
  - Interactive **Vertical Timeline** for progress tracking and section navigation.
  - **Summary Drawer**: Side/bottom drawer for final review before shipment creation.
  - Sequential section loading: steps reveal only as previous data is validated.
- Added: Package Details Enhancements
  - **Declared Value**: New field for insurance and customs purposes.
  - Refined **Content Description**: Full-width input with proper labeling.
  - **Label Separation**: Weight and Declared Value now have dedicated labels and columns.
- Fixed: Rate Calculation & Compatibility
  - Corrected `ShippingEstimatePayload` structure to include required `customs` field.
  - Standardized system currency to **USD** for custom shipping flows.
  - Resolved build error in `NewShipmentPage` related to payload syntax.
  - Restored missing `ServiceSelection` and `SummaryDrawer` components.
- Changed: Terminology & Styling
  - Updated "Origin/Destination" to "Pick-up Details" and "Drop-off Details".
  - Integrated "Get a Quote" design patterns (double-fitting selectors, high-contrast inputs).
- Added: Navigation & Persistence Safety
  - **Unsaved Changes Notice**: On-page alert and `beforeunload` dialog to prevent data loss.
  - Selective persistence: Form state clears automatically upon navigation or completion.
- **Details**:
  - Implemented `StackedSection` and `VerticalTimeline` modular components.
  - Refactored `useShipmentStore` to manage multi-step state within a single page.
  - Ensured mobile responsiveness with sticky headers and adaptive drawer positioning.

### [1.14.6] - 2026-01-16 - Shipment Detail Page Fix & Type Safety Improvements

- Changed: Shipment Details Page Architecture
  - Migrated `app/app/shipments/[id]/page.tsx` to use the `useGetShipment` hook for unified data fetching.
  - Integrated modular tracking components: `TrackingOverview`, `TrackingDetails`, and `TrackingTimelineView`.
  - **Enhanced**: Now displays the **full tracking timeline** rather than a truncated view on the details page.
  - **Enhanced**: Added **Pickup Information** (Origin) to the tracking details view for a 360-degree journey overview.
  - Applied `deepTransformData` for consistent "MLS" branding across all shipment details.
- Fixed: Application-Wide Type Checking
  - Resolved multiple property errors in `utils/shipment-helper.ts` relating to the `Shipment` interface.
  - Fixed incorrect property usage in `app/app/dashboard/page.tsx` (`trackingNumber` -> `carrierTrackingNumber`).
  - Added mandatory `contact` property to all `Address` objects in `ServicePage` and `ShippingEstimatePage`.
- **Details**:
  - Improved the visual hierarchy of the shipment detail page with a clean sidebar for physical specifications.
  - Ensured all addresses in the shipping flow now include required contact metadata.
  - Verified full type safety of the client application with `bunx tsc --noEmit`.

### [1.14.5] - 2026-01-15 - Tracking Page Enhancement & Code Refactor

- Added: Modular Tracking Components
  - `TrackingSearch`: Unified search input and logic.
  - `TrackingOverview`: High-level status and tracking number display.
  - `TrackingDetails`: Consolidates drop-off and package content info.
  - `TrackingTimelineView`: Efficient timeline rendering with Top 2 + Gap + Bottom 1 logic.
  - `RecentShipments`: Cleaned up history buttons for the empty state.
- Changed: Enhanced Date & Time Formatting
  - Strictly following user requirement: `"15 may, 2026, 09:29pm"`.
  - Integrated year into all tracking dates.
  - Standardized 12-hour time format with lowercase am/pm.
- Changed: Refactored Tracking Page Architecture
  - Cleaned up `/app/track/page.tsx` to be more readable and efficient.
  - Strictly using `TrackingResponse` interface as the data source.
  - Added comprehensive comments and JSDoc documentation.
- **Details**:
  - Optimized timeline sorting and filtering logic.
  - Improved error handling and loading states with consistent UI feedback.

### [1.14.4] - 2026-01-14 - Implementation of Track Shipment Page

- Added: Dedicated Track Shipment Page (`/app/track`)
  - Minimalist search interface for MLS tracking IDs.
  - Enhanced empty state showing the user's latest 5 shipments from history.
  - Interactive "Recent Shipments" buttons for quick re-tracking.
  - Detailed shipment timeline with status cards, location markers, and event timestamps.
  - Tailwind pulse skeleton loaders for a smooth data-fetching experience.
- Changed: Updated Sidebar Navigation
  - Corrected the "Track Shipment" link to point to the new internal route.
  - Ensured active state highlighting works correctly in the sidebar.
- **Details**:
  - Integrated with the backend `trackShipment` and `getShipmentHistory` endpoints.
  - Enforced authentication protection via the `app/app` directory layout.
  - Standardized design using brand colors and icons from `react-icons/fi`.

### [1.14.3] - 2026-01-14 - Copy-to-Clipboard Feature & Layout Refinement

- Added: Subtle Copy-to-Clipboard Feature
  - Created reusable `<CopyButton />` with tooltip and visual success feedback.
  - **Enhanced Feedback**: Tooltip automatically changes to "Copied!" during the success state.
  - Integrated copy buttons into Account page (Email, User ID) and Shipments page (Tracking Numbers).
- Changed: Shipment History Layout Optimization
  - Refactored the shipment list rows to use fixed-width Flexbox columns.
  - Ensured consistent vertical alignment of status badges and action icons regardless of recipient name or tracking code length.
- **Details**:
  - Implemented logic to prevent parent link triggers when clicking copy buttons.
  - Standardized the visual hierarchy on the Shipments page using `shrink-0` and `basis` utilities.

### [1.14.2] - 2026-01-14 - Fix Authentication Refresh Endpoint

- Fixed: Updated incorrect refresh token endpoint from `/auth/refresh` to `/auth/refresh-token` in `api/index.ts`.
- Fixed: Resolved documentation inconsistencies in `openapi.json` regarding the refresh endpoint.
- **Details**:
  - This fix ensures that users who select "Remember me" during login stay authenticated as their access tokens can now be correctly refreshed.
  - Verified that the persistence preference is correctly handled in `LoginForm.tsx` and `setTokens`.

### [1.14.1] - 2026-01-14 - Fix Metadata Base Warning

- Fixed: Resolved Next.js metadata warning by adding `metadataBase` to root metadata in `app/layout.tsx`.
- **Details**:
  - Configured `metadataBase` to use `NEXT_PUBLIC_APP_URL` environment variable with a fallback to `http://localhost:3000`.
  - Verified fix via TypeScript compiler and local development logs.

### [1.14.0] - 2026-01-13 - Comprehensive User Authentication & Profile Flow

- Added: Unified "Profile Stack" UI
  - Implemented a card-based layout in `app/app/account/page.tsx` for grouped account actions.
  - **ProfileCard**: Social-media style user overview with verification status.
  - **AccountStack/AccountCard**: Scalable containers for categorizing settings.
- Added: Enhanced Email Management
  - **VerificationBanner**: Persistent call-to-action for unverified accounts.
  - **VerifyEmailModal**: Pop-up code entry flow for account verification.
  - **EmailChangeModal**: Two-step modal flow (Request -> Confirm) for secure email updates.
- Added: Password Security Features
  - **ChangePasswordForm**: Secure in-app password updates for authenticated users.
  - **ForgotPasswordPage**: Unified public flow for password recovery via 6-digit codes.
- Changed: API Client Modernization
  - Updated `api/auth/index.ts` to fully map all endpoints from `openapi.json`.
  - Implemented refresh token revocation in `logout` handler.
  - Integrated project-standard `useToast` for real-time feedback on all operations.
- **Details**:
  - Refactored `ProfileForm` to include detailed address management.
  - Optimized modal architecture using React Portals for consistent UI layering.
  - Enforced strict client-side validation for all sensitive inputs.
  - **Refinement**: Integrated `PasswordInput` with visibility toggles for all password fields.
  - **Refinement**: Automated verification code generation upon clicking "Verify Now" in the banner.

### [1.13.0] - 2026-01-13 - API Refactoring and Dashboard Data Integration

- Added: Real-time Dashboard Statistics
  - Implemented `useShipmentStats` hook for frontend-side calculation of active/completed shipments and monthly spend.
  - Replaced mock dashboard data with live API data from `get-shipment-history`.
- Added: Enhanced Shipment Identification
  - **New Title Logic**: Priority given to `Recipient Name • City` (e.g., "Adedotun Gabriel • New York City") for better identification.
  - **Custom Tracking Numbers**: Standardized display of `MLS-TRK-...` custom identifiers across all shipment lists.
  - **Subtitles**: Added concise subtitles showing `Creation Date • Price` (e.g., "13 Jan 2026 • 1658.01 PLN") for quick context.
- Changed: Comprehensive API Route Refactoring
  - Migrated all frontend API calls to use new descriptive backend routes (e.g., `/auth/login-user`, `/shipments/get-shipment-history`).
  - Consolidated shipping and shipments APIs into a single `api/shipments` service.
- Fixed: Dashboard & Statistics Refinements
  - **Robust Spend Calculation**: Improved monthly/lifetime spend logic to be case-insensitive for payment statuses (e.g., matching "PAID", "succeeded").
  - **Human-Readable Statuses**: Integrated a status formatter to convert enums like `IN_TRANSIT` to "In Transit".
- Added: Centralized `shipment-helper` Utility
  - Created `utils/shipment-helper.ts` to unify status formatting and display name generation logic across the application.
- **Details**:
  - Unified data presentation between the Dashboard "Recent Shipments" list and the "Shipment History" page.
  - Optimized statistics aggregation to happen during the data fetching layer for zero-latency UI updates.
  - Updated `Shipment` type definitions to include expanded address and tracking metadata.

### [1.12.0] - 2026-01-05 - Shipment Creation Flow Refinements and Fixes

- Added: Payment Verification Page
  - Created `/app/shipments/new/verify` to handle Stripe redirects.
  - Displays shipment status (tracking number, label) or failure messages.
  - Automatically verifies payment session with backend.
- Added: State/Province Code Enforcement
  - Integrated `country-state-city` library for dynamic state dropdowns.
  - Enforced mandatory state codes for countries that require them (e.g., US, Canada).
  - Updated `AddressForm` to dynamically validate state presence.
- Changed: Shipment Payload Refinement
  - Implemented strict shipment types (`LocalShipmentPayload` vs `InternationalShipmentPayload`).
  - Ensured `customs` data is only sent for international shipments.
  - Mapped package details (Value, Description, Currency) to Customs Declaration automatically.
- Fixed: Carrier Name Transformation
  - Updated logic to correctly transform "FedEx" (case-insensitive) to "MLS" in all views.
- Fixed: Pricing Display
  - Updated Service Selection and Summary pages to use `actualPrice` from API response.
- Added: SEO Enhancements
  - Configured Open Graph image in `app/layout.tsx` using `public/images/og-image.png`.
- **Details**:
  - Refactored `getPayload` helper to ensure strict type safety before submission.
  - Resolved `RECIPIENTS.STATEORPROVINCECODE.INVALID` errors by ensuring 2-digit state codes are sent.

### [1.11.0] - 2026-01-04 - Dashboard UI Refresh

- Changed: Dashboard UI Enhancements
  - **Stats Cards**: Redesigned with solid brand colors (Blue, Yellow, Lavender) and added icons.
  - **Create Shipment Button**: Added "Plus" icon for better visibility.
  - **Recent Shipments**: Added distinctive "View All" button with arrow icon.
  - **Empty State**: Created colorful, illustrated empty state for new accounts.

### [1.10.0] - 2026-01-04 - App Structure Refactor and Authentication Enhancements

- Changed: Major Application Restructuring (`/app` separation)
  - Public marketing pages moved to `app/(marketing)` group (Home, About, Contact, Login, Register, Tracking, Estimator)
  - Authenticated application pages moved to `app/app` segment (Dashboard, Shipments, Account)
  - **URL Changes**: Dashboard is now `/app/dashboard`, Shipments `/app/shipments`, Account `/app/account`
- Changed: Layout Architecture
  - Created `MarketingLayout` (`app/(marketing)/layout.tsx`) for public pages (includes Header/Footer)
  - Created `AppLayout` (`app/app/layout.tsx`) for authenticated pages (includes SidebarNav, auto-login check)
  - Updated Root Layout `app/layout.tsx` to only handle global providers
- Changed: Authentication System Refactor
  - Replaced local storage usage with persistent Zustand store (`persist` middleware)
  - Created cleaner API abstraction layer in `api/auth`
  - Updated hooks (`useLogin`, `useRegister`, `useLogout`) to manage store state and API calls
  - Removed aggressive 401 logging from console to reduce noise
- Added: Enhanced User Feedback
  - Integrated `useToast` for Login and Registration flows
  - Added specific error messages extracted from API responses (e.g., "Invalid Credentials", "Account Exists")
  - Added "Signing in..." and "Creating Account..." loading toasts
- **Details**:
  - Updated `SidebarNav` to link to new `/app` routes
  - Updated `DashboardPage` and `ShipmentsPage` internal links
  - Login redirects successful users to `/app/dashboard`

### [1.9.0] - 2025-12-16 - Enhanced Shipping Estimate Page

- Added: Display of all available shipping rates in estimate results
- Added: Skeleton loading state for better user experience during estimation
- Changed: Updated API types to include `deliveryDescription` and `warnings`
- **Details**:
  - Implemented a list view for rates showing service name, delivery description, and price.
  - Replaced "Type" section with Price display.
  - Removed Warnings display as per user request.
  - Fixed: Updated `Rate` type and display logic to correctly show price and currency from new API structure.
  - Added a "Book" button placeholder for each rate.

### [1.8.1] - 2025-12-11 - Guest ID Integration Refinement

- Changed: Renamed `GuestIDInitializer` to `guest-id-initializer.tsx` for file naming consistency
- Fixed: Integrated dynamic `guestId` into Shipping Estimate payload (replaced hardcoded value)
- **Details**:
  - Validated that shipping estimates now correctly associate with the anonymous guest session.

### [1.8.0] - 2025-12-11 - Shipping Estimate Rebranding and Contact Updates

- Changed: Rebranded all FedEx shipping estimates to MLS
  - Replaced "FedEx" with "MLS" in all shipping rates and service descriptions
  - Simplified service names (e.g., "International Connect Plus" -> "MLS Connect+")
- Changed: Updated contact information
  - Address: ul. kpt pilota zwirki 17, 90-539 Łódź
- Changed: Updated social media links
  - Added X (Twitter) link pointing to `@momentumlogserv`
  - Removed placeholder Facebook link
- Added: Anonymous Guest Tracking
  - Implemented persistent `mls_guest_id` cookie for tracking unauthenticated sessions
  - Added Axios interceptor to automatically inject `X-Guest-ID` header into API requests
- **Details**:
  - Implemented `transformShippingData` utility for deep recursive cleaning of shipping API responses to ensure consistent branding.
  - Verified social links and address in Footer and Contact page.
  - Guest ID format: `mls_guest_[uuid]`

### [1.7.0] - 2025-12-04 - Shipping Estimate page redesign and geolocation enhancements

- Added: Redesigned Shipping Estimate Hero Section
  - New `ShippingHero` component with 2-column layout (Text + Showcase)
  - New `ShippingProcessShowcase` component with animated steps (Enter Details -> Get Quote -> Ship It)
  - Replaced fixed background hero with contained, interactive layout for better usability
- Added: Enhanced Geolocation Features
  - Implemented Reverse Geocoding using OpenStreetMap Nominatim API
  - "Use current location" now fills the input with the full, building-level address instead of coordinates
  - Improved error handling with specific alerts for permission denial and timeouts
- Changed: Navigation Updates
  - Updated "Get a Quote" buttons in Header, How It Works, and CTA sections to link to `/shipping-estimate`
- Fixed: Hydration Mismatch Error
  - Replaced `styled-jsx` animations with Tailwind utilities in `ShippingProcessShowcase` to resolve server/client class name mismatches
- **Details**:
  - Configured geocoding with `zoom=18` for maximum address precision
  - Preserved existing form layout while improving the visual hierarchy above it

### [1.6.0] - 2025-12-03 - Social links and contact information update

- Changed: Updated social media links in Footer and Contact page
  - Removed Facebook and Twitter (X)
  - Added Instagram and LinkedIn
  - Added WhatsApp link
- Changed: Updated contact information
  - Email: `info@momentumlogservices.com`
  - Phone: `+48 795 069 276`
- Changed: Updated FAQ support link to direct to WhatsApp
- **Details**:
  - Commented out unused social links in code instead of deleting them
  - Ensured "Contact Us" buttons and links point to the correct new channels

### [1.5.0] - 2025-11-22 - Mobile experience overhaul and brand assets

- Added: Enhanced Mobile Navigation
  - Full-screen immersive overlay with `brand-blue` background
  - Smooth slide-in and fade-in animations for menu and links
  - Dynamic logo switching: Shows white logo (`logo-landscape-white.svg`) when menu is open
  - Auto-collapse functionality when a link is clicked
  - Active state highlighting with pulsing arrow indicator
  - Abstract background artifacts (glowing orbs, grid pattern) for premium feel
- Added: Brand Assets
  - `public/og-image.svg`: Custom Open Graph image for social sharing (1200x630)
  - `docs/og-image-prompt.md`: Detailed AI prompt for generating future brand images
  - Updated Favicon: Now using `public/favicon.svg` in `app/layout.tsx`
- Changed: FAQ Section Refactor
  - Moved `FAQSection` to `components/shared/` for reusability
  - Added `FAQSection` to the bottom of the Contact page
- **Details**:
  - Improved mobile close button visibility (switches to white on dark background)
  - Prevented body scrolling when mobile menu is open
  - Verified all assets use correct brand colors (`#005db1`, `#fcb417`)

### [1.4.0] - 2025-11-21 - About Us page with interactive showcases and core values

- Added: `AboutPage` (`/about`) with comprehensive company information and interactive storytelling
  - **Hero Section**:
    - Light-themed design with subtle animated background elements
    - Two-column layout featuring text on the left and interactive showcase on the right
    - "Revolutionizing Logistics" headline with brand color gradients
  - **Mission & Vision Section**:
    - Zig-zag layout alternating between text and visual showcases
    - Distinct styling for Mission (White bg) and Vision (Gray bg)
    - Interactive `MissionShowcase` visualizing "Instant Logistics" with automated process steps
    - Interactive `VisionShowcase` visualizing "Global Connectivity" with abstract network animations
  - **Core Values Section**:
    - Bento Grid layout for dynamic visual hierarchy
    - Four distinct value cards: Trust First, Innovation, Partnership, Global Mindset
    - Interactive `TrustShowcase`: Glassmorphic card displaying security verifications and trust score
    - Interactive `InnovationShowcase`: Tech-focused card with AI optimization stats and auto-routing visuals
    - `PartnershipShowcase`: Subtle background animation with connecting rings and dots
    - `GlobalMindsetShowcase`: Abstract map background with floating location markers
  - **Problem vs Solution Section**:
    - Comparative layout highlighting "The Old Way" vs "The Momentum Way"
    - Visual cues using red/cross and brand-yellow/check icons
  - **Integration**:
    - Reused `CTASection` and `FaqSection` for consistent user journey
- **Details**:
  - All new components follow the strict design system (flat, minimalist, custom CSS variables)
  - Responsive design ensuring optimal viewing on all devices
  - "use client" directive used for all interactive components

### [1.3.0] - 2025-11-21 - Home page enhancements, Contact page, and global navigation updates

- Added: `CTASection` to Home page
  - High-impact dark theme (`bg-brand-blue`) with split-screen layout
  - Interactive `DashboardShowcase` component simulating user dashboard
  - Floating animated elements and social proof indicators
- Added: `FAQSection` to Home page
  - Clean, light-themed accordion interface
  - Expandable/collapsible questions about tracking, quotes, and services
- Added: `ContactPage` (`/contact`)
  - Split layout with contact information and form
  - Disabled form state managed by global Zustand store (`utils-store.ts`)
  - "Form Temporarily Unavailable" overlay guiding users to alternative channels
- Added: Custom 404 Not Found page (`/not-found.tsx`)
  - "Lost Shipment" theme with driving truck animation
  - Interactive "Track Package" simulation
  - Clear actions to return home or contact support
- Changed: Footer redesign
  - Updated background to `bg-brand-blue` with high-contrast text
  - Added social media icons (Facebook, Twitter, Instagram, LinkedIn)
  - Removed "Services" column and links for streamlined navigation
- Changed: Global Navigation
  - Removed "Services" link from Header and Footer menus
- **Details**:
  - Implemented `zustand` for global state management of UI utilities
  - Enhanced accessibility with proper contrast ratios and semantic HTML
  - Consistent use of `react-icons/fa6` for iconography

### [1.2.1] - 2025-11-11 - Logo assets and branding updates

- Added: SVG logo assets for consistent branding across the application
  - `logo-landscape.svg`: Horizontal logo for header navigation
  - `logo-footer.svg`: Compact logo for footer section
  - `logo-square.svg`: Square version for potential future use
  - `logo-white.svg`: White variant for dark backgrounds
- Changed: Header component updated to include landscape logo
  - Imported `logo-landscape.svg` as React component using Next.js Image
  - Positioned logo on the left side of the navigation bar
  - Maintained responsive design with appropriate sizing
- Changed: Footer component updated to include footer logo
  - Added `logo-footer.svg` using Next.js Image component
  - Integrated logo with existing footer layout and styling
  - Ensured proper alt text and accessibility
- Removed: Temporary logo placeholder `logo-temp.jpg`
  - Replaced with proper SVG logo assets

### [1.2.0] - 2025-11-10 - How It Works section with interactive step showcases

- Added: `HowItWorks` section component with three-step interactive workflow
  - Section heading with brand color highlight ("Momentum Moves")
  - Call-to-action button with clipboard icon for quote requests
  - Responsive spacing and layout using Container component
  - "use client" directive for Next.js App Router compatibility
- Added: `HowItWorksStep` component for reusable step layouts
  - Flexible grid layout with alternating image/text positions (left/right)
  - Dynamic primary and accent color system using CSS variables
  - Helper functions for color resolution (supports hex, CSS variables, and custom color names)
  - Background color opacity calculation for accent colors (10% opacity backgrounds)
  - Numbered step titles with color-coded styling
  - Feature points with bullet indicators matching accent colors
  - Responsive design (1-column mobile, 2-column tablet/desktop)
  - Rounded borders and proper spacing for visual hierarchy
- Added: `QuoteEstimatorShowcase` component showcasing the quote process
  - Four-step timeline interface (Package Type → Dimensions → Pickup → Destination)
  - Interactive package type selector with price information
  - Dimension input display with checkboxes for fragile/special handling options
  - Pickup time slot selection with interactive buttons
  - Delivery option radio buttons with pricing tiers
  - Estimated timeline progress bar
  - Dashed border container with offset card design
  - Scrollable content area with hidden scrollbar
  - Header (blue background) and footer (yellow background) sections
  - "use client" directive for Next.js App Router compatibility
- Added: `ShipmentShowcase` component showcasing the shipment confirmation flow
  - Five-step timeline (Account Created → Shipment Details → Price Breakdown → Delivery Options → Total)
  - Pricing breakdown with individual fee line items (Base Rate, Service Fee, Fuel Surcharge, Insurance, Signature Fee)
  - Delivery options display with selected options highlighted
  - Account status and membership information
  - Order ID and payment confirmation footer
  - Rotated card effect (rotate-2 sm:rotate-3) for visual interest
  - Responsive sizing for mobile and desktop
  - "use client" directive for Next.js App Router compatibility
- Added: `TrackingStepShowcase` component showcasing real-time tracking
  - Five-checkpoint timeline (Confirmed → Picked Up → In Transit → Out for Delivery → Delivered)
  - Current active state highlighting for "In Transit" checkpoint
    - Ring effect on current checkpoint icon
    - Dedicated background styling with left border
    - Progress bar showing transit progress (65%)
    - ETA display with real-time status message
  - Completed checkpoints with check icons
  - Pending checkpoints in disabled state (gray)
  - Tracking ID display with current status badge
  - Split vertical timeline line (active portion in accent-dark, inactive in gray)
  - Live location update information
  - "use client" directive for Next.js App Router compatibility
- Added: Integration of all showcases into homepage `page.tsx`
  - `HowItWorks` section added after `ValueProp` section
  - Proper component import with '@/' alias
  - Appropriate section ordering and spacing
- Changed: Color system utilization across all showcase components
  - All components use custom CSS variables (`brand-blue`, `brand-yellow`, `accent-dark`, `accent-light`)
  - No raw Tailwind color classes used
  - Proper contrast ratios maintained for accessibility
- **Details**:
  - All showcase components follow the flat, minimalist design philosophy
  - No gradients used; solid colors only
  - Interactive elements include proper hover states and visual feedback
  - Hidden scrollbars maintained across scrollable areas using `.scrollbar-hide` utility
  - Responsive design tested across mobile (sm), tablet (md), and desktop (lg) breakpoints
  - Font stack uses `font-work-sans` for headings and proper weight hierarchy

### [1.1.0] - 2025-11-08 - Value Proposition section with interactive showcases

- Added: `ValueProp` section component showcasing three core value propositions
  - Multi-color bento grid layout (Instant Quotes, Live Tracking, Simplified Logistics)
  - Section heading with multi-tone text treatment for visual emphasis
  - Integration of three interactive showcase components into each value prop card
- Added: Interactive `TrackingShowcase` component with real-time features
  - Clickable copy button for tracking number with clipboard integration
  - Toast notification ("Copied!") that appears in center of screen for 2 seconds
  - Notification bell icon on "Get notified" button
  - Hidden scrollbar in timeline while maintaining scroll functionality
  - "use client" directive for Next.js App Router compatibility
- Added: Interactive `SimplifiedLogisticsShowcase` component with multi-step logistics flow
  - Stateful checkboxes for "Signature Required" and "Insurance" options
  - Stateful radio buttons for delivery preferences (Leave at door / Meet at door)
  - Interactive buttons with cursor-pointer effect
  - Hidden scrollbar in content area
  - Full-width responsive layout on mobile
  - "use client" directive for Next.js App Router compatibility
- Added: CSS utility class `.scrollbar-hide` in `globals.css` for cross-browser scrollbar hiding
  - Supports Chrome, Safari, Opera, Firefox, and Edge
- Changed: Both showcase components now use React hooks (`useState`) for interactive state management
- Fixed: Mobile responsiveness for `SimplifiedLogisticsShowcase` component
  - Changed from absolute positioning to normal flow layout
  - Added proper spacing with `pt-4` and responsive padding
  - Converted fixed heights to max-heights for flexible content

### [1.0.1] - 2025-11-07 - Button component update

- Changed: Updated button component hover states to include a ring effect and improved color contrast for better visibility.

### [1.0.0] - 2025-11-06 - Hero section and footer casing/styling

- Added: Homepage hero section matching product context
  - Bold headline with yellow highlight treatment
  - Subtitle and dual CTAs (Get a Quote, Learn more)
  - Three feature cards (Tracking, Quotes, International Shipping)
  - Uses existing `Container` and `Button` components and project color variables
- Changed: Default hero text color set to dark via `text-foreground` to match white background
- Changed: `components/layout/footer.tsx` styling updated to use CSS variables (`bg-background`, `text-foreground`, `text-brand-blue`) instead of raw Tailwind colors
- Fixed: Case-only rename warning from TypeScript by removing `components/layout/Footer.tsx` and keeping lowercase `components/layout/footer.tsx`; verified imports use lowercase path in `app/layout.tsx`
- Removed: Uppercase `components/layout/Footer.tsx`
- **Details**:
  - Case-only rename process for macOS/Windows (case-insensitive FS):
    - Use: `git mv -f Footer.tsx footer.tsx`
    - If TS keeps warning, restart TS server in VS Code and re-run `bunx tsc --noEmit`
    - Ensure imports match casing and `git status` shows the rename
