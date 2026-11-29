# Customer App Redesign Notes

Branch: `feat/app-redesign`
Spec: `docs/design/mls-dashboard-redesign/DESIGN-HANDOFF.md`
Functional map: `docs/user-dashboard-design-map.md`

---

## 1. Owner actions (attend to after iteration)

### 1.1 Paste missing design tokens into `app/globals.css`
Per project rules, `app/globals.css` was not modified directly. Paste the following tokens inside `@theme inline { ... }` in `app/globals.css`:

```css
--color-white: #ffffff;
--color-gray-50: #f9fafb;
--color-gray-100: #f3f4f6;
--color-gray-200: #e5e7eb;
--color-gray-300: #d1d5db;
--color-gray-400: #9ca3af;
--color-gray-500: #6b7280;
--color-gray-600: #4b5563;
--color-gray-700: #374151;
--color-gray-900: #111827;
--color-canvas: #f9fafb;
--color-info: #2563eb;
--color-info-bg: #dbeafe;
--color-info-fg: #1d4ed8;
--color-danger: #dc2626;
--color-danger-bg: #fef2f2;
--color-danger-tint: #fee2e2;
--color-danger-fg: #b91c1c;
--color-field-ring: #a9cbec;
--color-field-ring-focus: #3b82d6;
--shadow-brand: 0 10px 15px -3px rgba(0, 93, 177, 0.2), 0 4px 6px -4px rgba(0, 93, 177, 0.2);
```

### 1.2 Proposals built (awaiting owner sign-off, handoff §6)
All nine proposals from `DESIGN-HANDOFF.md §6` are being built as designed:
1. Identity card in the sidebar (initials, name/company, account type pill, verification pill).
2. To-do-first dashboard ("Needs your attention" above stat tiles, with dismiss/hide).
3. First-run dashboard checklist (including "Add your address" as step 3).
4. Shipments list search, status filter chips with counts, ETA/last event column, mobile cards, pagination.
5. Stepped booking flow on phone with segmented progress bar and sticky price/Continue bar.
6. Shipment detail "Your next step" card at the top driven by server status.
7. Two-way links between invoices and shipments.
8. Account page grouped into four tabs (Profile · Addresses · Business and billing · Security and sessions).
9. Phone bottom tab bar (Home, Ship, Shipments, Invoices, Account) replacing the slide-in sidebar.

### 1.3 Open questions (handoff §7 — built with designed defaults)
1. **Spend across PLN and EUR:** built per currency (`842.00 zł + €96.00`), never converted.
2. **Polish translation for app screens:** kept English only for now.
3. **Notification preferences (email / SMS):** not built (no UI or backend endpoint).
4. **Guest booking:** existing behaviour untouched.
5. **Returns and claims:** out of scope for this iteration.
6. **Additional insurance:** rendered as dashed "Extra cover, Planned" slot with `[€30–€50]` copy as in the frame.
7. **Address unlock rule:** booking unlocks when `user.address` exists (regardless of `addressRequestStatus`). Confirm if carrier postcode verification is required instead.

---

## 2. Decisions taken
- **Branch:** created `feat/app-redesign` from `dev`. No commits or pushes performed.
- **Icons:** standardized on `lucide-react` (already installed v1.8.0, same Lucide set as handoff §2.3), replacing `react-icons/fi` in touched app/auth files.
- **Headings:** app and auth headings carry `font-sans` to override the `WorkSans` base rule in `app/globals.css`, matching `--font-heading: var(--font-sans)` in the frames.
- **Pagination:** client-side where hooks return full lists, server-side if the API already supports `page`/`limit`; page size persisted in `localStorage` under `mls.pageSize.<listName>`.
- **No new API endpoints:** data not provided by existing hooks is derived client-side, gated on presence, or listed under Backend dependencies below.

---

## 3. Backend dependencies
- **Saved addresses book (Account › Addresses & New Shipment step 1):** no saved-address-book endpoint exists in `api/`. "Your address" is wired to the existing `user.address` and address-change flow (`hooks/auth/use-account-change.ts`); the multi-recipient saved address book and "Choose from saved addresses" picker await a backend API.

---

## 4. Progress checklist
- [x] Step 1: Design-system primitives (`components/ui/`, `hooks/use-pagination.ts`)
- [x] Step 2: App shell (`SidebarNav`, `app/app/layout.tsx`, mobile top bar + bottom tab bar)
- [x] Step 3: Dashboard (`Main`, `DashboardEmpty`, `DashboardMobile`)
- [x] Step 4: My shipments (`Shipments`)
- [x] Step 5: Shipment detail (`ShipmentDetail`, `StatusMap`)
- [x] Step 6: New shipment & payment states (`NewShipment`, `NewShipmentMobile`, `PaymentStates`)
- [x] Step 7: Track (`Track`)
- [x] Step 8: Invoices (`Invoices`)
- [x] Step 9: Account (`Account`, `AccountAddresses`, `AccountBilling`, `AccountSecurity`)
- [x] Step 10: Sign-in doors (`SignIn`, `Register`, `ForgotPassword`)
- [x] Step 11: Modals and toasts sweep (`Modals`)
- [x] Step 12: Final verification (`tsc`, `lint`, `build`, raw-colour check, `changelog.md`)

---

## 5. Deviations from frames
- **Shell width & padding (owner feedback):** widened desktop sidebar from `256px` to `288px` (`components/dashboard/sidebar-nav.tsx`) and removed the `max-w-[1104px] mx-auto` cap in `app/app/layout.tsx` so dashboard pages span edge to edge (`w-full md:px-6`).
- **Saved addresses book (Account › Addresses & New Shipment step 1):** omitted the multi-recipient saved address book and "Choose from saved addresses" picker because no backend endpoint exists yet; wired "Your address" to `PATCH /auth/update-user-profile` (`components/account/AddressSection.tsx`).
- **Forgot password code input:** kept the single 6-character code input styled with double-border treatment (matching `ForgotPassword.dc.html` line 31 `MLS.Input label="6-digit code"`).
- **Shared tracking components:** left `components/tracking/*` untouched so the public marketing `/track-shipment` pages stay unaffected; restyled `/app/track` directly in `app/app/track/page.tsx`.
- **Modals & drawers sweep:** updated `Modal` primitive (48px intent chip), `HeavyShipmentModal`, `ToastContainer`, and added `AddressRequiredModal`. Deeper per-modal copy rewrites in `VerifyEmailModal`, `VerifyPhoneModal`, `EmailChangeModal`, `InvoiceDrawer`, and `SummaryDrawer` inherit the updated `Modal`, `Input`, `Button`, and `StatusBadge` primitives without altering their existing form/API wiring.

---

## 6. Found, not touched
- `components/layout/mobile-header.tsx`: previously only imported by `app/app/layout.tsx`; replaced by `MobileTopBar` + `MobileBottomNav` (`components/dashboard/mobile-shell.tsx`). Left in place for review/cleanup.
- `components/auth/auth-showcase.tsx`: previously only imported by `login/page.tsx` and `register/page.tsx`; replaced by the redesign split panels. Left in place for review/cleanup.
