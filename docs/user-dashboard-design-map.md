# User Dashboard Design Map: the signed-in customer app

Prepared: 29 November 2026 (client version 1.59.0)
Purpose: a complete map of every screen, feature, state and plan in the signed-in customer area (`/app/*`) and its sign-in doors, to be used as the brief for a design proposal.

This document sits beside `docs/design-brief.md`, which covers the whole website and the business. This one goes deeper on the part a customer uses once logged in. Like the brief, it describes **what exists and what each screen must do**, not how it should look. Section 9 lists design opportunities: these are suggestions for the proposal, clearly marked, not decided product behaviour.

**Key used below:** **Built** = in the code today · **Server-gated** = built on the client, appears only when the server sends it · **Planned** = agreed or specified, not built · **Proposal** = a design idea from this review, not agreed.

Sources: the code under `app/app/`, `components/`, `changelog.md` (to v1.59.0), `docs/PROJECT-STATUS.md`, `docs/design-brief.md`, `docs/mls-dev-plan.md`, and the PRDs in `docs/prd/`.

---

## 1. The app at a glance

| # | Screen | Route | Nav item | Purpose in one line |
| --- | --- | --- | --- | --- |
| A1 | Sign in | `/login` | (public) | Enter with email or phone and password |
| A2 | Create account | `/register` | (public) | Sign up as Individual or Business |
| A3 | Forgot password | `/auth/forgot-password` | (public) | Reset a password with an emailed code |
| 1 | Dashboard | `/app/dashboard` | Dashboard | Overview: counts, spend, recent shipments |
| 2 | New shipment | `/app/shipments/new` | New Shipment | Book a shipment in six stacked steps |
| 2a | Payment confirmation | `/app/shipments/new/verify` | (none) | Confirm the gateway payment after checkout |
| 2b | Payment success | `/app/shipments/payment-success` | (none) | Receipt and next steps after a paid booking |
| 3 | Track shipment | `/app/track` | Track Shipment | Find any shipment by tracking number |
| 4 | My shipments | `/app/shipments` | My Shipments | List of every shipment |
| 5 | Shipment detail | `/app/shipments/[id]` | (from list) | Everything about one shipment, and its actions |
| 6 | Invoices | `/app/invoices` | Invoices | Invoice list with search and status filter |
| 7 | Invoice detail | `/app/invoices/[id]` | (from list) | The receipt, payment and update of one invoice |
| 8 | Account | `/app/account` | Account | Profile, business account, billing, security, sessions |
| 9 | Not found | any unknown `/app/*` | (none) | In-app 404 |

Nine signed-in screens, two transitional payment pages, three sign-in doors, and about a dozen modals and drawers (section 6).

---

## 2. The shell (every signed-in screen)

**Built**

- **Desktop:** fixed left sidebar (width 256 px) with the landscape logo, six nav items with icons, and "Sign Out" at the bottom. Content area scrolls on its own, on a light grey background.
- **Mobile:** a top header with a menu button; the sidebar slides in over a dark backdrop and locks page scroll.
- **Nav items, in order:** Dashboard · New Shipment · Track Shipment · My Shipments · Invoices · Account. "My Shipments" stays highlighted on a shipment detail, but not on New Shipment.
- **Session handling:** with no token the customer is sent to `/login?redirect=<where they were>` and returns there after signing in. The profile refreshes on every app open behind the cached one (account type can change between sessions and decides the customs form). A loading screen shows only on a cold start.
- **Forced sign-out messages** shown on the login page, by reason: session expired · session ended · password changed · ended for security reasons · account not active.

**Not present today (design inputs):** no avatar or name in the shell, no notifications, no search, no language or currency switch in the app shell, no help entry. The app screens are English only.

---

## 3. Sign-in doors

### A1. Sign in (`/login`)
- Fields: "Email or phone number", password (show/hide).
- States: signing in, failure, the five forced sign-out banners above, redirect after success.
- Links: create account, forgot password.

### A2. Create account (`/register`)
- A tab at the top: **Individual** or **Business**.
- Fields: full name, email address, phone (country-code input), password, confirm password; Business adds **Company name** and **NIP / Tax Number** (label must say "NIP / Tax Number", many companies are not Polish).
- States: account already exists; created (redirects to login); created as business: "Your business details are waiting for review. Until approved, you can use the account as an individual."
- Rule: the account type decides which customs declaration the customer files. It is not chosen per shipment.

### A3. Forgot password (`/auth/forgot-password`)
- Two stages: email address, then "Enter the code we sent to your email and your new password" (code, new password, confirm).
- States: sending, code sent, mismatch, failed, success ("You can now login").

---

## 4. Screens in detail

### 1. Dashboard (`/app/dashboard`)

**Job:** answer "what is happening with my parcels, and what have I spent?" at a glance, and start a new booking.

**Built**
- Title "Dashboard" and a primary "New Shipment" button.
- Three stat cards: **Active Shipments** (count) · **Completed** (count) · **Total Spend** (euro icon). Calculated in the browser from the shipment history.
- **Recent Shipments** list (length adapts to screen size), each row opens the shipment; "View All" goes to My Shipments.
- Empty state: box icon, message and "New Shipment" button.

**Specified but not shown:** the dashboard PRD (`docs/prd/prd-dashboard-stats.md`) asks for spend **this month and lifetime**; only one total is shown. Spend mixes PLN and EUR shipments; how to show two currencies is open (see section 10).

### 2. New shipment (`/app/shipments/new`)

**Job:** book and pay for a shipment without talking to anyone. The largest screen (about 1,100 lines).

**Built: six stacked sections**, each collapses to a summary once confirmed, with a vertical progress timeline and a review drawer:

| Step | Section | Contents |
| --- | --- | --- |
| 1 | **Pick-up Details** | Address with Google Places suggestions (street, city, postcode, state, country), contact name, email, phone. Non-blocking reminder to double-check name, street, postcode, city |
| 2 | **Drop-off Details** | Same fields for the recipient |
| 3 | **Package Details** | One or more packages; weight and L/W/H; metric or imperial for the whole shipment; size presets; stackable or not; add and remove. 70 kg or more opens the **Heavy shipment** modal (freight team via WhatsApp, phone, email). Above Momentum's online limit (30 kg by default) the server sends "Request a quote on WhatsApp" instead of prices |
| 4 | **Customs Details** (international only) | One declaration line per package: description, weight, value, **HS code** with "Suggest a code" (six-digit code and up to three alternatives, tips for vague descriptions) and a link to the official finder. Business accounts give NIP / Tax Number; both tick shipper declarations. The form differs for Individual and Business |
| 5 | **Service Selection** | Up to three tiers: **Fastest, Balanced, Economy**, each with price and delivery window. Carrier names hidden. PLN / EUR switch (no re-quote), or "Charged in EUR on this route" on fixed-currency lanes. Price shows all-inclusive total with "incl. 23% VAT …" |
| 6 | **Billing Details** (required) | Who the invoice is issued to: name, street, postcode, city, country, email, phone; "I'm ordering as a business" adds company and NIP / EU VAT number, checked against the official register on blur. Prefilled and saved to the account. **The customer cannot reach the review or pay until a complete billing address is saved** (see 7, "Address gate") |

**Review drawer (summary):** every package, the selected service with its notes and the route footnote, VAT line, and **"How will the parcel leave you?"**: drop off, or courier pickup with a day (next working day onwards) and a ready-from / until window. Then "Save and review shipment" and payment.

**Payment:** Stripe (card) or PayU (default for Polish customers). The booking is created in the currency on screen.

**States and messages to design:** verify your email first (blocks booking) · billing details needed · quote expired, prices fetched again · packages changed since quote · prices have changed · calculation failed · creation failed · redirecting to invoice · tax number register down ("we will verify it for you") · tax number unknown (invoiced as a private customer) · no price on route (for example Nigeria and EU) · heavy shipment.

**Planned:** **additional insurance** button for higher-value goods (customer re-declares value, flat fee of about €30 to €50). Every package already carries standard insurance. The design should leave room for it in steps 3 to 6.

### 2a. Payment confirmation (`/app/shipments/new/verify`)

**Built:** "Confirming Your Payment…" while the gateway confirms. PayU still processing: "This page updates by itself", and after a while "PayU hasn't confirmed it yet. Don't pay again: we'll email you…". Failure: "We couldn't process your payment. No charges were made." A "Need Help?" block. On success it moves to the shipment.

### 2b. Payment success (`/app/shipments/payment-success`)

**Built:** success mark, the invoice receipt, and next steps. When our team prepares the label (status `LABEL_PENDING`): "Your label is being prepared. Once it's ready you can print it and choose how to send the parcel" and "We'll email your label…". Error state if the confirmation cannot be loaded.

### 3. Track shipment (`/app/track`)

**Job:** find one shipment fast by its `MLS-…` number.

**Built**
- Tracking search field.
- Result: **Overview** (status, route), **Details** (sender, recipient, packages), **Timeline** (Momentum status as the source of truth; the carrier's wording shown separately; staff-recorded steps with place and note).
- Unpaid shipment: "awaiting payment" with a button to continue to pay.
- Failed shipment: message to contact support. Not found: "Shipment not found or access denied."
- Idle state: package icon, prompt, and a **Recent Shipments** list to jump to.

### 4. My shipments (`/app/shipments`)

**Built**
- Title and "New Shipment" button.
- One row per shipment: package icon, tracking number with copy button ("Tracking Unavailable" when none), status, route, chevron to open.
- Row action menu: **View Shipment · Copy Tracking Number · Duplicate Shipment** (opens a pre-filled new booking).
- Empty state "No shipments found." and an error state.

**Not present:** no search, status filter, sort, date range or pagination. The original plan asked for "filter by status, search by tracking code", and each card to show status, ETA and last event.

### 5. Shipment detail (`/app/shipments/[id]`)

**Job:** everything about one shipment, and every action the customer can take on it. The second most important screen.

**Built: blocks on the page**
- **Header:** tracking number with copy, status, "Track Publicly" link (opens the shareable public page), **Download Label** (PDF named `MLS-<tracking>.pdf`), **"Track on <carrier> site"** when staff added a carrier link.
- **Payment pending banner** for unpaid shipments, opening the **Invoice drawer** to pay or renew, and the **Update Shipment** modal.
- **Fulfilment panel** (how the parcel reaches the carrier, see section 5): courier pickup booking with carrier-offered dates, ready and close times, driver notes (60 characters), cancel pickup; drop-off centre list with distance and opening hours (FedEx) or any DPD point; **Momentum collection** (request, pay fee by card or PayU, free when no fee); label being prepared; staff-booked handover (shows the booked day and window or the drop-off instruction); delivered; already on its way (no changes).
- **Preparation instructions:** print, attach, hand over.
- **Tracking:** overview, details, timeline (same views as Track).
- **Cancellation:** unpaid cancels at once ("Nothing has been charged, and it can't be undone"); paid and not handed over: "Request Cancellation" with an optional reason, which can be withdrawn; staff approve or reject and email the decision; refund to the original payment method.
- **Support:** "Shipment help" with Email us and Chat on WhatsApp, pre-filled with the tracking number, and a call option.
- Error states: shipment not found; tracking unavailable.

### 6. Invoices (`/app/invoices`)

**Built:** a two-pane layout. Left: **Invoices** list with "Search invoices…", tabs **All · Paid · Pending · Expired**, each row with amount, created date and a status badge. Right: an intro ("View, pay, and update invoice status in one place") until one is chosen. Empty states: "No invoices yet" and "No invoices match your search".

### 7. Invoice detail (`/app/invoices/[id]`)

**Built**
- Receipt view: seller and buyer (with NIP / VAT ID), logistics lines, totals, VAT; on EUR invoices the VAT in PLN with the NBP rate and date; reverse-charge line when sent.
- **Expiration countdown** banner and next to **Pay Now** on unpaid invoices.
- **Update Shipment** (when the payment link is gone): fetches fresh rates, choose again, a new payment link is made. States: billing details needed, prices changed, quote expired, rate calculation failed, update failed, updated.
- Print or download as PDF. Back to the list. Not-found state.

### 8. Account (`/app/account`)

**Built: a stack of cards, top to bottom**
1. **Verification banner** (unverified only): "Verify Email" sends a code.
2. **Profile card:** who is signed in.
3. **Personal Information:** full name, phone (changing it asks to verify the new number), company name on business accounts; **Change email** modal (new email, code, confirm).
4. **Business account card:** request a business account (company, NIP, why switching), withdraw a pending request, and switch back to individual only while an admin allows it. States: is business, pending review, individual.
5. **Billing details:** "Who your invoices are issued to. Saved once, used for every shipment." Same form as booking step 6. Required before any shipment can be created (section 7, "Address gate"), so the design should show clearly whether it is complete.
6. **Security:** change password (current, new 8+ characters, confirm). Success signs out every other device.
7. **Sessions:** where you're signed in, marked "This device", and sign out everywhere.
8. **Sign out.**

**Modals from here:** Verify email · Verify phone (6-digit code, resend) · Change email.

### 9. Not found (`/app/*`)
Shared not-found view inside the app shell.

---

## 5. Shipment lifecycle: what the customer sees at each status

The design must give each status a label, a colour or badge, and a clear "what happens next". Momentum's status is the source of truth. The "Actions available" column is read from the components' behaviour (`fulfillment-panel.tsx`, `shipment-cancellation.tsx`, `mls-collection-panel.tsx`) and is a summary: confirm edge cases against the code before final designs.

| Status (server) | Customer meaning | Actions available |
| --- | --- | --- |
| Created (unpaid) | Awaiting payment | Pay, update shipment, cancel at once |
| Payment failed | Payment did not go through | Pay again |
| Paid | Booked | Pickup, drop-off, label, request cancellation |
| Label pending | Our team is preparing your label (emailed) | Request cancellation |
| Awaiting fulfilment | Choose how the parcel leaves you | Book pickup, find drop-off, request collection |
| Pickup scheduled | Courier booked for a day and window | Cancel pickup (when carrier allows) |
| Awaiting drop-off | Bring it to a drop-off point | Drop-off list, label |
| Awaiting collection | Momentum will collect | Pay collection fee if due |
| Awaiting hub confirmation · At hub | At the Łódź sorting centre | Track |
| In transit | On its way | Track (no handover changes) |
| Delivered · Completed | Done | Duplicate, invoice |
| Cancelled | Cancelled (at your request, or by staff) | Duplicate |
| Failed · Creation failed | Something went wrong | Contact support |

Cancellation request (on top of any paid status): requested, withdrawn, approved, rejected with a note.

---

## 6. Modals, drawers and overlays

| Component | Opens from | Purpose |
| --- | --- | --- |
| Summary drawer | New shipment | Review everything, handover choice, pay |
| Heavy shipment modal | Package step (70 kg+) | Hand over to the freight team |
| Account verification modal | New shipment | Verify email or complete account before booking |
| Fulfilment info modal | Shipment detail | Learn about courier pickup or drop-off |
| Invoice drawer | Shipment detail | See and pay the invoice without leaving |
| Update shipment modal | Shipment detail, invoice detail | Re-price an unpaid shipment |
| Cancellation dialog | Shipment detail | Cancel, or request with a reason |
| HS code suggestion | Customs step | Suggest a code from a description |
| Verify email / Verify phone / Change email | Account, banner | Codes and confirmations |
| Toasts | Everywhere | Success, warning and error feedback |
| Action menu | Shipments list | Row actions |

---

## 7. Cross-cutting rules the design must respect

- **Two account types** (Individual, Business) with different customs and billing paths; business approval is reviewed by staff.
- **Two currencies** (PLN, EUR) wherever a price appears; some routes are charged in one fixed currency.
- **One all-inclusive price.** Quote stage shows no VAT amount; booking and invoices show it. No carrier or handling fee breakdown.
- **Carrier names hidden** in service choices (Momentum branding); a carrier name may appear only as "Track on <carrier> site".
- **Weight thresholds:** 30 kg (default) asks for a quote on WhatsApp; 70 kg goes to freight.
- **Placeholders never show sample personal data** ("Full name", never "John Doe").
- **Verification gate:** email must be verified before booking.
- **Address gate:** a complete billing address (name, street, postcode, city, country, email, phone) is required before a shipment can be created, because it is the address the invoice is issued to. There is **no proof of address**: no upload, no document check, no staff approval of the address. The customer only has to provide it. Other requirements may be added later; none are decided. It is entered once, in booking step 6 or on the Account page's Billing details card, then prefilled for every shipment. Mechanism: the client unlocks the review only when `billing.complete` is true (`app/app/shipments/new/page.tsx`), and if the server still refuses the booking with `BILLING_PROFILE_REQUIRED` or `BILLING_PROFILE_INCOMPLETE` the customer is sent back to step 6 with "Add your billing details before creating the shipment." The client still carries a fallback for a server reason `ADDRESS_PROOF_REQUIRED` ("We need to verify your billing address… Please contact support."), but address proof is not part of the product and nothing needs designing for it. The same check applies when updating an unpaid shipment ("Billing Details Needed", pointing to the Account page). The older rule, an approved address on the account itself, is switched off: `hasApprovedAddress()` in `utils/verification-helpers.ts` always returns true and the verification modal is called with `requiresAddressUpdate={false}`. Pick-up and drop-off addresses are taken per shipment in steps 1 and 2.
- **Mobile first:** the client's main complaint on the public site was endless scrolling on a phone; the booking flow and shipment detail are long on mobile today.
- **Support is always one tap away:** email, WhatsApp (+48 579 306 288), phone.

---

## 8. Planned and not built (design so they can slot in later)

| Feature | Source | Where it lands |
| --- | --- | --- |
| Additional insurance (flat fee, re-declared value) | Design brief 5.6 | Booking steps, summary, invoice |
| Dashboard spend this month and lifetime | `prd-dashboard-stats.md` | Dashboard stats |
| Search and filter shipments by status and tracking number | Original plan §2 | My shipments |
| Guest booking, then claim shipments into an account | Original plan §1 | Payment success, sign-up, dashboard |
| Rebook, request a return, open a claim | Original plan §2 | Shipment detail |
| Event notifications by email and SMS (paid, picked up, out for delivery, delivered, exception) | Original plan §2 | Account (preferences), notification centre |
| DHL shipping switched on for customers | GTM Phase 2 | Service tiers (no visual change), collection panel |
| AI-assisted HS code that picks the code automatically | Design brief 8 | Customs step |
| More Momentum offices as drop-off points | Design brief 8 | Drop-off list |
| Polish for the app screens | Open item for client | Every screen |

---

## 9. Design opportunities (Proposal, not agreed)

Observations from this review that a proposal could address. Each needs the owner's decision before it becomes product behaviour.

1. **Shell identity:** show the customer's name, account type (Individual or Business, pending) and verification state in the sidebar or header.
2. **Dashboard as a to-do list:** surface what needs action (unpaid invoices with countdowns, shipments awaiting pickup booking, labels ready to print, pending cancellation or business review) above the stats.
3. **Shipments list:** search, status filter chips, and per-row status badge, ETA and last event; card layout on mobile.
4. **Merge Track into My Shipments**, or keep Track for any number (including ones not in the account) and make that difference clear.
5. **Booking flow on mobile:** a step-by-step pager with a sticky price bar instead of one long stacked page.
6. **Shipment detail hierarchy:** one "next step" card at the top driven by status (section 5), with tracking, documents, cancellation and support below.
7. **Invoices:** link both ways between an invoice and its shipment; show currency per invoice.
8. **Account:** group into tabs or sections (Profile, Business and billing, Security) to shorten the page.
9. **Empty and first-run states:** a new account's dashboard should guide to the first quote.

---

## 10. Open questions for the client

1. Total Spend across PLN and EUR: show one converted total, or one per currency?
2. Should the app screens be translated into Polish?
3. Which notifications should customers receive, and can they choose (email, SMS)?
4. Is guest booking still wanted?
5. Returns and claims: in scope for the next design, or later?
6. Additional insurance: final fee and wording.
