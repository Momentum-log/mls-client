import assert from "node:assert/strict";
import { displayPrice, offersCurrencySwitch } from "@/utils/price";

// Multi-currency PublicPrice: respects preferred currency when present in totals
const multiCurrencyOption = {
  currency: "PLN",
  price: {
    total: 123,
    currency: "PLN" as const,
    vat: {
      amount: 23,
      ratePercent: 23,
      code: "23" as const,
    },
    totals: {
      PLN: { total: 123, vat: 23 },
      EUR: { total: 28.5, vat: 5.33 },
    },
  },
};

assert.equal(offersCurrencySwitch(multiCurrencyOption), true);

assert.deepEqual(displayPrice(multiCurrencyOption, "EUR"), {
  total: 28.5,
  vat: 5.33,
  ratePercent: 23,
  vatCode: "23",
  currency: "EUR",
});

assert.deepEqual(displayPrice(multiCurrencyOption, "PLN"), {
  total: 123,
  vat: 23,
  ratePercent: 23,
  vatCode: "23",
  currency: "PLN",
});

// Unsupported preferred currency falls back to quote's own currency
assert.deepEqual(displayPrice(multiCurrencyOption, "USD"), {
  total: 123,
  vat: 23,
  ratePercent: 23,
  vatCode: "23",
  currency: "PLN",
});

// Single-currency PublicPrice: ignores preference and reports no switch
const singleCurrencyOption = {
  currency: "EUR",
  price: {
    total: 42,
    currency: "EUR" as const,
    vat: {
      amount: 0,
      ratePercent: 0,
      code: "0" as const,
    },
    totals: {
      EUR: { total: 42, vat: 0 },
    },
  },
};

assert.equal(offersCurrencySwitch(singleCurrencyOption), false);
assert.equal(offersCurrencySwitch(undefined), false);
assert.deepEqual(displayPrice(singleCurrencyOption, "PLN"), {
  total: 42,
  vat: 0,
  ratePercent: 0,
  vatCode: "0",
  currency: "EUR",
});

// Legacy breakdown fallback
const legacyBreakdownOption = {
  currency: "PLN",
  breakdown: {
    basePrice: 100,
    markup: 0,
    subtotal: 100,
    vat: 23,
    vatRate: 23,
    total: 123,
    currency: "PLN" as const,
  },
};

assert.deepEqual(displayPrice(legacyBreakdownOption, "EUR"), {
  total: 123,
  vat: 23,
  ratePercent: 23,
  vatCode: "23",
  currency: "PLN",
});

// Bare actualPrice fallback when neither price nor breakdown is present
assert.deepEqual(
  displayPrice({ currency: "PLN", actualPrice: 55.5 }, "EUR"),
  {
    total: 55.5,
    vat: null,
    ratePercent: 0,
    vatCode: null,
    currency: "PLN",
  },
);

assert.deepEqual(displayPrice({ currency: "EUR" }), {
  total: 0,
  vat: null,
  ratePercent: 0,
  vatCode: null,
  currency: "EUR",
});

console.log("price.check.ts: all assertions passed");
