/**
 * Account type — the sign-up answer that replaces the per-shipment
 * "business or individual?" question.
 *
 * `accountType` is captured once at registration and returned on every
 * user-shaped response. It decides which branch of the `customs` discriminated
 * union a shipment is filed under, so the derivation lives here rather than in
 * the form — the customs form, the estimate step and anything added later must
 * agree, and a second copy of the rule is a second place for it to drift.
 *
 * @module utils/account-type
 */

import { AccountType, User } from "@/types/auth";

/** Whether the signed-in account is a business. */
export const isBusinessAccount = (user: User | null | undefined): boolean =>
  user?.accountType === "BUSINESS";

/**
 * Maps an account onto its customs clearance branch.
 *
 * Total — there is no third case, and an absent user falls to the individual
 * branch, which is also the server's registration default.
 */
export const customsTypeForUser = (
  user: User | null | undefined,
): "S" | "I" => (isBusinessAccount(user) ? "S" : "I");

/** Human label for the clearance branch, shown read-only on the customs form. */
export const customsTypeLabel = (customsType: "S" | "I"): string =>
  customsType === "S" ? "Business (Simplified)" : "Individual";

/** Human label for the account type itself, shown read-only on the profile. */
export const accountTypeLabel = (accountType: AccountType): string =>
  accountType === "BUSINESS" ? "Business" : "Individual";

// Customs item categories moved to utils/shipment-categories.ts (MLS #6).
