import assert from "node:assert/strict";
import { deepBrandCarrierDisplay } from "./carrier-branding";
import { isServerLabelPath } from "./label-link";

// 1. carrierTrackingUrl must survive branding untouched (never fedex.com -> mls.com).
const transformed = deepBrandCarrierDisplay({
  carrierTrackingUrl: "https://www.fedex.com/fedextrack/?trknbr=794612345678",
  labelUrl: "https://tracktrace.dpd.com.pl/label.pdf",
  carrierName: "FedEx Priority",
});

assert.equal(
  transformed.carrierTrackingUrl,
  "https://www.fedex.com/fedextrack/?trknbr=794612345678",
);
assert.equal(transformed.labelUrl, "https://tracktrace.dpd.com.pl/label.pdf");
assert.equal(transformed.carrierName, "MLS Priority");

// 2. isServerLabelPath distinguishes authenticated server download paths from links/base64.
assert.equal(isServerLabelPath("/api/shipments/abc-123/label"), true);
assert.equal(isServerLabelPath("https://www.fedex.com/label.pdf"), false);
assert.equal(isServerLabelPath("data:application/pdf;base64,JVBERi0="), false);
assert.equal(isServerLabelPath(null), false);

console.log("carrier-branding & label-link checks passed.");
