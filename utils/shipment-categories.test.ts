import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SHIPMENT_CATEGORIES,
  dhlCodeForCategory,
  isShipmentCategory,
  shipmentCategoryLabel,
} from "./shipment-categories";

describe("shipment categories", () => {
  it("offers Olakunle's 15 categories plus Gift and Return Goods", () => {
    assert.equal(SHIPMENT_CATEGORIES.length, 17);
    assert.ok(SHIPMENT_CATEGORIES.some((c) => c.label === "Local Herbs"));
  });

  it("sends a category with its own DHL code as that code", () => {
    assert.equal(dhlCodeForCategory("documents", "S"), "91");
    assert.equal(dhlCodeForCategory("commercial_goods", "I"), "11");
    assert.equal(dhlCodeForCategory("samples", "I"), "32");
    assert.equal(dhlCodeForCategory("return_goods", "I"), "21");
  });

  it("sends any other category as Other (9)", () => {
    assert.equal(dhlCodeForCategory("local_herbs", "S"), "9");
    assert.equal(dhlCodeForCategory("machinery", "I"), "9");
  });

  it("sends business-only codes as Other on an individual declaration", () => {
    assert.equal(dhlCodeForCategory("documents", "I"), "9");
    assert.equal(dhlCodeForCategory("gift", "I"), "9");
    assert.equal(dhlCodeForCategory("gift", "S"), "31");
  });

  it("labels the pick, or the DHL code for older shipments", () => {
    assert.equal(
      shipmentCategoryLabel({ itemCategory: "local_herbs", categoryOfItem: "9" }),
      "Local Herbs",
    );
    assert.equal(shipmentCategoryLabel({ categoryOfItem: "91" }), "Documents");
    assert.equal(shipmentCategoryLabel(null), null);
    assert.equal(isShipmentCategory("fireworks"), false);
  });
});
