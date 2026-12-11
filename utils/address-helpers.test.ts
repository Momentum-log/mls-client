import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyManualParts,
  getMissingAddressFields,
  isNonPostalCountry,
  isPlaceholderPostalCode,
  resolveStreetAddress,
} from "./address-helpers";
import { shippingFormSchema } from "@/app/(marketing)/shipping-estimate/schema";
import type { AutocompleteSuggestion, PlaceDetails } from "@/types/location";

const murtalaSuggestion: AutocompleteSuggestion = {
  description:
    "Murtala Muhammed International Airport Hotel - Lagos (LOS), Ikeja, Nigeria",
  placeId: "ChIJhRTXUeeROxARmk_Rp3PtIvI",
  mainText: "Murtala Muhammed International Airport Hotel - Lagos (LOS)",
  secondaryText: "Ikeja, Nigeria",
};

const murtalaDetails: PlaceDetails = {
  name: "Murtala Muhammed International Airport Hotel - Lagos (LOS)",
  street: "",
  streetNumber: "",
  route: "",
  hasStreet: false,
  city: "Ikeja",
  state: "Lagos",
  stateCode: "LA",
  country: "Nigeria",
  countryCode: "NG",
  zip: "",
  formattedAddress: "Ikeja, Lagos, Nigeria",
};

const lekyesSuggestion: AutocompleteSuggestion = {
  description: "8 Lekyes Road, Ado, Nigeria",
  placeId: "ChIJU-0FyxAPThARSfVkB2wUgQY",
  mainText: "8 Lekyes Road",
  secondaryText: "Ado, Nigeria",
};

const lekyesDetails: PlaceDetails = {
  name: "8 Lekyes Road",
  street: "8 Lekyes Road",
  streetNumber: "8",
  route: "Lekyes Road",
  hasStreet: true,
  city: "Ado",
  state: "Federal Capital Territory",
  stateCode: "Federal Capital Territory",
  country: "Nigeria",
  countryCode: "NG",
  zip: "900101",
  formattedAddress: "8 Lekyes Rd, Ado 900101, Federal Capital Territory, Nigeria",
};

describe("resolveStreetAddress", () => {
  it("uses the main text when it is the street itself, without city and country", () => {
    assert.equal(
      resolveStreetAddress(lekyesDetails, lekyesSuggestion),
      "8 Lekyes Road",
    );

    const polishSuggestion: AutocompleteSuggestion = {
      description: "Długa 10, Łódź, Poland",
      placeId: "pl-1",
      mainText: "Długa 10",
      secondaryText: "Łódź, Poland",
    };
    const polishDetails: PlaceDetails = {
      ...lekyesDetails,
      name: "Długa 10",
      street: "Długa 10",
      streetNumber: "10",
      route: "Długa",
      hasStreet: true,
      city: "Łódź",
      country: "Poland",
      countryCode: "PL",
      zip: "90-001",
      formattedAddress: "Długa 10, 90-001 Łódź, Poland",
    };
    assert.equal(
      resolveStreetAddress(polishDetails, polishSuggestion),
      "Długa 10",
    );
  });

  it("uses the main text when it names the parsed street, even without a number", () => {
    const suggestion: AutocompleteSuggestion = {
      description: "Piotrkowska, Łódź, Poland",
      placeId: "pl-2",
      mainText: "Piotrkowska",
      secondaryText: "Łódź, Poland",
    };
    const details: PlaceDetails = {
      ...lekyesDetails,
      street: "Piotrkowska",
      streetNumber: "",
      route: "Piotrkowska",
      hasStreet: true,
      city: "Łódź",
      countryCode: "PL",
    };
    assert.equal(resolveStreetAddress(details, suggestion), "Piotrkowska");
  });

  it("skips a main text that is too long and falls back to the parsed street", () => {
    const suggestion: AutocompleteSuggestion = {
      description: "Aleja Marszałka Józefa Piłsudskiego 15/23, Łódź, Poland",
      placeId: "pl-3",
      mainText: "Aleja Marszałka Józefa Piłsudskiego 15/23",
      secondaryText: "Łódź, Poland",
    };
    const details: PlaceDetails = {
      ...lekyesDetails,
      street: "Piłsudskiego 15/23",
      hasStreet: true,
      city: "Łódź",
      countryCode: "PL",
    };
    assert.equal(resolveStreetAddress(details, suggestion), "Piłsudskiego 15/23");
  });

  it("prefers parsed street when description > 35 chars and street exists", () => {
    const longSuggestion: AutocompleteSuggestion = {
      description: "ul. Bokserska 64, 02-690 Warszawa, Poland",
      placeId: "abc",
      mainText: "Bokserska 64",
      secondaryText: "Warszawa, Poland",
    };
    const details: PlaceDetails = {
      ...lekyesDetails,
      street: "Bokserska 64",
      hasStreet: true,
      city: "Warszawa",
      countryCode: "PL",
      zip: "02-690",
    };
    assert.equal(resolveStreetAddress(details, longSuggestion), "Bokserska 64");
  });

  it("uses short suggestion description (<= 35 chars) when Google returned no street", () => {
    const shortPoiSuggestion: AutocompleteSuggestion = {
      description: "Blue Tower, Ikeja, Nigeria",
      placeId: "poi-short",
      mainText: "Blue Tower",
      secondaryText: "Ikeja, Nigeria",
    };
    assert.equal(
      resolveStreetAddress(murtalaDetails, shortPoiSuggestion),
      "Blue Tower, Ikeja, Nigeria",
    );
  });

  it("falls back to suggestion mainText when description > 35 chars and Google returned no street", () => {
    assert.equal(
      resolveStreetAddress(murtalaDetails, murtalaSuggestion),
      "Murtala Muhammed International Airport Hotel - Lagos (LOS)",
    );
  });

  it("ignores Plus Codes in street and falls back to mainText", () => {
    const plusDetails: PlaceDetails = {
      ...murtalaDetails,
      street: "8G4R+2X Ikeja",
      hasStreet: true,
    };
    assert.equal(
      resolveStreetAddress(plusDetails, murtalaSuggestion),
      "Murtala Muhammed International Airport Hotel - Lagos (LOS)",
    );
  });

  it("falls back to details.name when no suggestion is provided, and returns empty if all candidates are Plus Codes", () => {
    assert.equal(
      resolveStreetAddress(murtalaDetails, undefined),
      "Murtala Muhammed International Airport Hotel - Lagos (LOS)",
    );
    const allPlus: PlaceDetails = {
      ...murtalaDetails,
      name: "8G4R+2X Ikeja",
      street: "8G4R+2X",
    };
    assert.equal(resolveStreetAddress(allPlus, undefined), "");
  });
});

describe("postal helpers & getMissingAddressFields", () => {
  it("flags placeholder postal codes", () => {
    assert.equal(isPlaceholderPostalCode(""), true);
    assert.equal(isPlaceholderPostalCode("000"), true);
    assert.equal(isPlaceholderPostalCode("00000"), true);
    assert.equal(isPlaceholderPostalCode("00-000"), true);
    assert.equal(isPlaceholderPostalCode("000 00"), true);
    assert.equal(isPlaceholderPostalCode("00000-000"), true);
    assert.equal(isPlaceholderPostalCode("02-690"), false);
  });

  it("flags postalCode when missing for postal-aware country and state for US/CA", () => {
    assert.deepEqual(
      getMissingAddressFields(murtalaDetails, murtalaSuggestion.mainText),
      ["postalCode"],
    );
    const usNoState: PlaceDetails = {
      ...lekyesDetails,
      country: "United States",
      countryCode: "US",
      stateCode: "",
      zip: "10001",
    };
    assert.deepEqual(getMissingAddressFields(usNoState, "350 5th Ave"), [
      "state",
    ]);
  });

  it("flags postalCode for placeholder zip and city when Plus Code", () => {
    const badPlace: PlaceDetails = {
      ...murtalaDetails,
      city: "8G4R+2X Ikeja",
      zip: "00000",
    };
    assert.deepEqual(
      getMissingAddressFields(badPlace, murtalaSuggestion.mainText),
      ["city", "postalCode"],
    );
  });

  it("does not flag postalCode for non-postal countries", () => {
    const dubai: PlaceDetails = {
      ...murtalaDetails,
      city: "Dubai",
      country: "United Arab Emirates",
      countryCode: "AE",
      zip: "",
    };
    assert.equal(isNonPostalCountry("AE"), true);
    assert.equal(isNonPostalCountry("TZ"), false);
    assert.deepEqual(getMissingAddressFields(dubai, "Sheikh Zayed Rd"), []);
  });
});

describe("shippingFormSchema", () => {
  const baseValid = {
    pickup: {
      countryCode: "AE",
      stateOrProvinceCode: "",
      city: "Dubai",
      postalCode: "",
      street: "Sheikh Zayed Rd",
      email: "sender@example.com",
      phoneNumber: "+971501234567",
    },
    dropoff: {
      countryCode: "PL",
      stateOrProvinceCode: "MZ",
      city: "Warszawa",
      postalCode: "02-690",
      street: "Bokserska 1",
    },
    globalWeightUnit: "KG" as const,
    globalDimUnit: "CM" as const,
    packages: [
      {
        id: "pkg-1",
        selectedPreset: "small",
        weight: 2,
        dimensions: { length: 30, width: 20, height: 15 },
      },
    ],
    isStackable: true,
  };

  it("allows empty postalCode for non-postal country (AE)", () => {
    const parsed = shippingFormSchema.safeParse(baseValid);
    assert.equal(parsed.success, true);
  });

  it("rejects empty and placeholder 00000 postalCode for postal-aware country (PL) at dropoff.postalCode", () => {
    for (const badZip of ["", "00000", "00-000"]) {
      const res = shippingFormSchema.safeParse({
        ...baseValid,
        dropoff: { ...baseValid.dropoff, postalCode: badZip },
      });
      assert.equal(res.success, false);
      if (!res.success) {
        assert.equal(
          res.error.issues.some(
            (i) => i.path.join(".") === "dropoff.postalCode",
          ),
          true,
        );
      }
    }
  });

  it("rejects street longer than 35 characters at pickup.street", () => {
    const res = shippingFormSchema.safeParse({
      ...baseValid,
      pickup: {
        ...baseValid.pickup,
        street: "Murtala Muhammed International Airport Hotel - Lagos (LOS)",
      },
    });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.equal(
        res.error.issues.some((i) => i.path.join(".") === "pickup.street"),
        true,
      );
    }
  });

  it("requires stateOrProvinceCode for US and CA addresses", () => {
    const res = shippingFormSchema.safeParse({
      ...baseValid,
      dropoff: {
        countryCode: "US",
        stateOrProvinceCode: "",
        city: "New York",
        postalCode: "10001",
        street: "350 5th Ave",
      },
    });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.equal(
        res.error.issues.some(
          (i) => i.path.join(".") === "dropoff.stateOrProvinceCode",
        ),
        true,
      );
    }
  });
});

describe("applyManualParts", () => {
  const gdansk: PlaceDetails = {
    name: "Długa 1",
    street: "Długa 1",
    hasStreet: true,
    city: "",
    state: "Pomeranian Voivodeship",
    stateCode: "PM",
    country: "Poland",
    countryCode: "PL",
    zip: "",
    formattedAddress: "Długa 1, Poland",
  };

  it("fills only the parts Google left out with what the user typed", () => {
    const parts = getMissingAddressFields(gdansk, gdansk.street).filter(
      (part) => part !== "street",
    ) as ("city" | "state" | "postalCode")[];
    assert.deepEqual(parts, ["city", "postalCode"]);

    const filled = applyManualParts(gdansk, parts, {
      city: " Gdańsk ",
      state: "XX",
      postalCode: " 80-831 ",
    });
    assert.equal(filled.city, "Gdańsk");
    assert.equal(filled.zip, "80-831");
    assert.equal(filled.stateCode, "PM", "keeps the state Google returned");
    assert.deepEqual(getMissingAddressFields(filled, filled.street), []);
  });

  it("upper-cases a typed US state code", () => {
    const austin: PlaceDetails = {
      ...gdansk,
      city: "Austin",
      stateCode: "",
      countryCode: "US",
      zip: "78701",
    };
    const filled = applyManualParts(austin, ["state"], {
      city: "",
      state: "tx",
      postalCode: "",
    });
    assert.equal(filled.stateCode, "TX");
    assert.equal(filled.city, "Austin");
  });
});
