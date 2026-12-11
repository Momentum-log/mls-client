import { z } from "zod";
import {
  isNonPostalCountry,
  isPlaceholderPostalCode,
  MAX_STREET_LENGTH,
} from "@/utils/address-helpers";

// Shared schemas
export const contactSchema = z.object({
  personName: z.string(),
  companyName: z.string().default(""),
  phoneNumber: z.string().default(""),
  email: z.string().email().optional().or(z.literal("")),
});

export const addressSchema = z.object({
  postalCode: z.string().min(1, "Postal code is required"),
  countryCode: z.string().min(2, "Country code is required"),
  streetLines: z.array(z.string()).min(1, "Street lines are required"),
  city: z.string().min(1, "City is required"),
  stateOrProvinceCode: z.string().min(2, "State/Province code is required"),
  residential: z.boolean().default(false),
  // W2a: quotes carry a contact only when a real one is known.
  contact: contactSchema.optional(),
});

export const weightSchema = z.object({
  units: z.enum(["KG", "LB"]),
  value: z.number().min(0.1, "Weight must be at least 0.1"),
});

export const dimensionsSchema = z.object({
  length: z.number().min(1, "Length is required"),
  width: z.number().min(1, "Width is required"),
  height: z.number().min(1, "Height is required"),
  units: z.enum(["CM", "IN"]),
});

export const packageDetailsSchema = z.object({
  weight: weightSchema,
  dimensions: dimensionsSchema,
});

// The strict payload schema (what we send to mutation)
export const shippingEstimatePayloadSchema = z.object({
  pickup: addressSchema,
  dropoff: addressSchema,
  packages: z.array(packageDetailsSchema).min(1, "At least one package is required"),
  guestId: z.string().min(1, "Guest ID is required"),
  userCountryCode: z.string().length(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

const validateAddressPostalAndState = (
  addr: {
    countryCode: string;
    stateOrProvinceCode?: string;
    postalCode?: string;
  },
  ctx: z.RefinementCtx,
) => {
  const country = addr.countryCode.trim().toUpperCase();
  if (
    !isNonPostalCountry(country) &&
    isPlaceholderPostalCode(addr.postalCode)
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["postalCode"],
      message: "Zip code is required",
    });
  }
  if (
    (country === "US" || country === "CA") &&
    !addr.stateOrProvinceCode?.trim()
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["stateOrProvinceCode"],
      message: "State/Province is required",
    });
  }
};

// The simpler form schema (what the user interacts with)
export const shippingFormSchema = z.object({
  pickup: z
    .object({
      countryCode: z.string().min(2, "Country is required"),
      stateOrProvinceCode: z.string().optional(),
      city: z.string().min(1, "City is required"),
      postalCode: z.string().optional().default(""),
      street: z
        .string()
        .min(1, "Street address is required")
        .max(
          MAX_STREET_LENGTH,
          `Street address cannot exceed ${MAX_STREET_LENGTH} characters`,
        ),
      email: z
        .string()
        .email("Invalid email address")
        .min(1, "Email is required"),
      phoneNumber: z.string().min(1, "Phone number is required"),
    })
    .superRefine(validateAddressPostalAndState),
  dropoff: z
    .object({
      countryCode: z.string().min(2, "Country is required"),
      stateOrProvinceCode: z.string().optional(),
      city: z.string().min(1, "City is required"),
      postalCode: z.string().optional().default(""),
      street: z
        .string()
        .min(1, "Street address is required")
        .max(
          MAX_STREET_LENGTH,
          `Street address cannot exceed ${MAX_STREET_LENGTH} characters`,
        ),
    })
    .superRefine(validateAddressPostalAndState),
  globalWeightUnit: z.enum(["KG", "LB"]).default("KG"),
  globalDimUnit: z.enum(["CM", "IN"]).default("CM"),
  packages: z.array(
    z.object({
      id: z.string(),
      selectedPreset: z.string(),
      weight: z.number().min(0.1, "Weight must be greater than 0"),
      dimensions: z.object({
        length: z.number().min(1, "Length must be at least 1"),
        width: z.number().min(1, "Width must be at least 1"),
        height: z.number().min(1, "Height must be at least 1"),
      }),
    })
  ).min(1, "At least one package is required"),
  isStackable: z.boolean(),
});

export type ShippingFormValues = z.infer<typeof shippingFormSchema>;
