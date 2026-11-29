/** Regression self-check for drop-off center normalization. Run: `bun utils/dropoff-centers.check.ts` */
import assert from "node:assert/strict";
import {
  formatOperatingHoursSummary,
  normalizeDropoffCenters,
} from "./dropoff-centers";

// 1. Wrapped envelope `{ data: { centers: [...] } }` with structured operatingHours & missing distance
const wrapped = normalizeDropoffCenters({
  status: "success",
  data: {
    centers: [
      {
        name: "Parcel Shop Piotrkowska",
        address: { street: "ul. Piotrkowska 120", city: "Łódź", zip: "90-001" },
        operatingHours: { mon: { open: "08:00", close: "20:00" } },
      },
    ],
  },
});
assert.equal(wrapped.length, 1);
assert.equal(wrapped[0].centerName, "Parcel Shop Piotrkowska");
assert.deepEqual(wrapped[0].address.streetLines, ["ul. Piotrkowska 120"]);
assert.equal(Number.isNaN(wrapped[0].distanceKm), true);
assert.equal(wrapped[0].operatingHours?.default, "08:00–20:00");

// 2. Direct array with string distance and missing address
const direct = normalizeDropoffCenters([
  { centerName: "Hub", distanceKm: "1.45" },
]);
assert.equal(direct.length, 1);
assert.equal(direct[0].distanceKm, 1.45);
assert.deepEqual(direct[0].address.streetLines, []);

// 3. Unexpected primitive / null payload never throws
assert.deepEqual(normalizeDropoffCenters(null), []);
assert.deepEqual(normalizeDropoffCenters({ unexpected: true }), []);

// 4. Operating hours never returns an object
assert.equal(formatOperatingHoursSummary({ mon: { open: "09:00", close: "17:00" } }), "09:00–17:00");
assert.equal(formatOperatingHoursSummary({ mon: "09:00-17:00" }), "09:00-17:00");
assert.equal(formatOperatingHoursSummary({}), null);

console.log("dropoff-centers: ok");
