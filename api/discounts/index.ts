import apiClient from "@/api";

export interface ValidatedDiscountResponse {
  valid: boolean;
  discountCodeId: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  includesVat: boolean;
  currency: string;
  breakdown: {
    originalGross: number;
    originalNet: number;
    originalVat: number;
    discountAmount: number;
    finalNet: number;
    finalVat: number;
    finalGross: number;
    includesVat: boolean;
  };
}

export async function validateDiscountCode(params: {
  code: string;
  orderGross: number;
  currency: "PLN" | "EUR" | "NGN";
  vatRatePercent?: number;
}): Promise<ValidatedDiscountResponse> {
  const { data } = await apiClient.post<ValidatedDiscountResponse>(
    "/discounts/validate",
    params,
  );
  return data;
}
