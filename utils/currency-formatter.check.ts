import assert from "node:assert/strict";
import {
  formatCurrency,
  formatCurrencyCompact,
  getCurrencyCode,
  getCurrencyForCountry,
  getCurrencySymbol,
  toSupportedCurrency,
} from "@/utils/currency-formatter";

assert.equal(getCurrencySymbol("PLN"), "zł");
assert.equal(getCurrencySymbol("EUR"), "€");
assert.equal(getCurrencyCode("PLN"), "PLN");
assert.equal(getCurrencyCode("EUR"), "EUR");

// PLN: comma decimal separator, symbol after amount
assert.equal(formatCurrency(100, "PLN"), "100,00 zł");
assert.equal(formatCurrency(45.99, "PLN"), "45,99 zł");
assert.equal(formatCurrency(45.996, "PLN"), "46,00 zł");
assert.equal(formatCurrency(100, "PLN", { showDecimals: false }), "100 zł");
assert.equal(formatCurrency(100, "PLN", { useISOCode: true }), "100,00 PLN");

// EUR: dot decimal separator, symbol before amount
assert.equal(formatCurrency(100, "EUR"), "€100.00");
assert.equal(formatCurrency(23.5, "EUR"), "€23.50");
assert.equal(formatCurrency(100, "EUR", { showDecimals: false }), "€100");
assert.equal(formatCurrency(100, "EUR", { useISOCode: true }), "100.00 EUR");

// Invalid / NaN amounts fall back safely
assert.equal(formatCurrency(Number.NaN, "PLN"), "0,00 zł");
assert.equal(formatCurrency(Number.NaN, "EUR"), "€0.00");

// Compact formatting
assert.equal(formatCurrencyCompact(100, "PLN"), "100 zł");
assert.equal(formatCurrencyCompact(45.5, "PLN"), "45,50 zł");
assert.equal(formatCurrencyCompact(23, "EUR"), "€23");
assert.equal(formatCurrencyCompact(23.5, "EUR"), "€23.50");
assert.equal(formatCurrencyCompact(Number.NaN, "PLN"), "0 zł");
assert.equal(formatCurrencyCompact(Number.NaN, "EUR"), "€0");

// Country-to-currency mapping
assert.equal(getCurrencyForCountry("PL"), "PLN");
assert.equal(getCurrencyForCountry("pl"), "PLN");
assert.equal(getCurrencyForCountry("DE"), "EUR");
assert.equal(getCurrencyForCountry("FR"), "EUR");

// NGN (Paystack): naira sign first, comma thousands.
assert.equal(formatCurrency(23000, "NGN"), "₦23,000.00");
assert.equal(formatCurrency(1234.5, "NGN", { useISOCode: true }), "1,234.50 NGN");
assert.equal(formatCurrencyCompact(23000, "NGN"), "₦23,000");
assert.equal(getCurrencySymbol("NGN"), "₦");
assert.equal(toSupportedCurrency("NGN"), "NGN");
assert.equal(toSupportedCurrency("USD"), "PLN");

console.log("currency-formatter.check.ts: all assertions passed");
