import assert from "node:assert/strict";
import {
  buildCreateShipmentPayload,
  toCanonicalAddress,
  type FlatAddress,
} from "@/utils/create-shipment-payload";

const sender: FlatAddress = {
  name: "Jan Kowalski",
  company: "MLS Sp. z o.o.",
  street: "ul. Marszałkowska 1",
  city: "Warszawa",
  postalCode: "00-001",
  country: "PL",
  phone: "+48123456789",
  stateOrProvinceCode: "MZ",
};

const recipient: FlatAddress = {
  name: "Anna Schmidt",
  street: "Alexanderplatz 5",
  city: "Berlin",
  postalCode: "10178",
  country: "DE",
  phone: "+4930123456",
};

assert.deepEqual(toCanonicalAddress(sender), {
  streetLines: ["ul. Marszałkowska 1"],
  city: "Warszawa",
  stateOrProvinceCode: "MZ",
  postalCode: "00-001",
  countryCode: "PL",
  residential: false,
  contact: {
    personName: "Jan Kowalski",
    phoneNumber: "+48123456789",
    companyName: "MLS Sp. z o.o.",
  },
});

assert.deepEqual(toCanonicalAddress(recipient), {
  streetLines: ["Alexanderplatz 5"],
  city: "Berlin",
  stateOrProvinceCode: "",
  postalCode: "10178",
  countryCode: "DE",
  residential: false,
  contact: {
    personName: "Anna Schmidt",
    phoneNumber: "+4930123456",
    companyName: "",
  },
});

const packages = [
  {
    weight: { value: 2.5, units: "KG" as const },
    dimensions: { length: 30, width: 20, height: 10, units: "CM" as const },
    numberOfPackages: 1,
  },
];

// Preserves opaque estimateId and routingRef unmodified, and maps update-mode IDs
const payload = buildCreateShipmentPayload({
  estimateId: "est_raw_123",
  routingRef: "dhl:ECONOMY_SELECT:hub-pl-de",
  sender,
  recipient,
  packages,
  userCountryCode: "PL",
  currency: "PLN",
  preferredPaymentOption: "payu",
  shipmentId: "ship_99",
  invoiceId: "inv_99",
  handover: { method: "DROPOFF" },
});

assert.equal(payload.estimateId, "est_raw_123");
assert.equal(payload.routingRef, "dhl:ECONOMY_SELECT:hub-pl-de");
assert.equal(payload.pickupAddress.countryCode, "PL");
assert.equal(payload.dropoffAddress.countryCode, "DE");
assert.equal(payload.shipmentId, "ship_99");
assert.equal(payload.invoiceId, "inv_99");
assert.deepEqual(payload.handover, { method: "DROPOFF" });
assert.equal(payload.packages.length, 1);

console.log("create-shipment-payload.check.ts: all assertions passed");
