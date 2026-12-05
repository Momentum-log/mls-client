"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import { z } from "zod";
import { AxiosError } from "axios";
import { Building2, User as UserIcon, UserPlus } from "lucide-react";
import { useRegister } from "@/hooks/auth/use-auth";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import PhoneInputComponent from "@/components/ui/phone-input";
import { useToast } from "@/hooks/use-toast";
import { AccountType, RegisterData } from "@/types/auth";
import { cn } from "@/utils/cn";

const ACCOUNT_TYPE_OPTIONS: {
  value: AccountType;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { value: "INDIVIDUAL", label: "Individual", icon: UserIcon },
  { value: "BUSINESS", label: "Business", icon: Building2 },
];

const registerSchema = z
  .object({
    name: z.string().min(1, "Full name is required"),
    email: z
      .string()
      .min(1, "Email address is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(6, "Password must be at least 6 characters long"),
    phone: z.string().min(1, "Phone number is required"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    accountType: z.enum(["INDIVIDUAL", "BUSINESS"]),
    companyName: z
      .string()
      .max(100, "Company name must be 100 characters or fewer"),
    nip: z.string().max(20, "NIP must be 20 characters or fewer"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => data.accountType === "BUSINESS" || !data.companyName.trim(),
    {
      message: "Company name is only allowed on a business account",
      path: ["companyName"],
    },
  )
  .refine((data) => data.accountType === "BUSINESS" || !data.nip.trim(), {
    message: "NIP is only allowed on a business account",
    path: ["nip"],
  });

/**
 * Customer registration form matching Register.dc.html.
 */
const RegisterForm = () => {
  const { mutateAsync: register } = useRegister();
  const router = useRouter();
  const { addToast } = useToast();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      accountType: "INDIVIDUAL" as AccountType,
      companyName: "",
      nip: "",
    },
    validate: (values) => {
      try {
        registerSchema.parse(values);
        return {};
      } catch (error) {
        if (error instanceof z.ZodError) {
          const formikErrors: Record<string, string> = {};
          error.issues.forEach((issue) => {
            const path = issue.path[0] as string;
            if (!formikErrors[path]) {
              formikErrors[path] = issue.message;
            }
          });
          return formikErrors;
        }
        return {};
      }
    },
    onSubmit: async (values, { setSubmitting }) => {
      try {
        addToast({
          type: "info",
          title: "Creating Account",
          message: "Please wait while we register your account...",
          duration: 2000,
        });

        const isBusiness = values.accountType === "BUSINESS";
        const companyName = values.companyName.trim();
        const nip = values.nip.trim();

        const registerData: RegisterData = {
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password,
          accountType: values.accountType,
          ...(isBusiness && companyName ? { companyName } : {}),
          ...(isBusiness && nip ? { nip } : {}),
        };

        await register(registerData);

        addToast({
          type: "success",
          title: "Registration Successful",
          message: isBusiness
            ? "Account created! Your business details are waiting for review. Until approved, you can use the account as an individual."
            : "Account created! Redirecting to login...",
          duration: isBusiness ? 6000 : 3000,
        });

        setTimeout(() => {
          const rawRedirect = new URLSearchParams(window.location.search).get(
            "redirect",
          );
          const safeRedirect =
            rawRedirect &&
            rawRedirect.startsWith("/") &&
            !rawRedirect.startsWith("//")
              ? rawRedirect
              : null;
          const nextQuery = safeRedirect
            ? `&redirect=${encodeURIComponent(safeRedirect)}`
            : "";
          router.push(`/login?registered=true${nextQuery}`);
        }, 1500);
      } catch (err) {
        const error = err as AxiosError<{ error: string; details?: string }>;

        let title = "Registration Failed";
        let msg = "Something went wrong. Please try again.";

        if (error.response?.status === 409) {
          title = "Account Already Exists";
          msg =
            "That email or phone number is already registered. Try signing in instead.";
        } else if (error.response?.data) {
          title = error.response.data.error || title;
          msg = error.response.data.details || error.message || msg;
        } else {
          msg = error.message || msg;
        }

        addToast({
          type: "error",
          title,
          message: msg,
          duration: 5000,
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const isBusiness = formik.values.accountType === "BUSINESS";

  const handleAccountTypeChange = (accountType: AccountType) => {
    formik.setFieldValue("accountType", accountType);
    if (accountType === "INDIVIDUAL") {
      formik.setFieldValue("companyName", "");
      formik.setFieldValue("nip", "");
    }
  };

  return (
    <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
      {/* Account Type Tabs */}
      <div
        role="tablist"
        aria-label="Account type"
        className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-[14px]"
      >
        {ACCOUNT_TYPE_OPTIONS.map(({ value, label, icon: Icon }) => {
          const active = formik.values.accountType === value;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleAccountTypeChange(value)}
              disabled={formik.isSubmitting}
              className={cn(
                "inline-flex items-center justify-center gap-2 h-11 rounded-[10px] text-[15px] font-bold transition-colors cursor-pointer",
                active
                  ? "bg-white text-brand-blue shadow-xs"
                  : "text-gray-700 hover:text-gray-900",
              )}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {isBusiness && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            id="companyName"
            name="companyName"
            type="text"
            label="Company name"
            placeholder="Company name"
            value={formik.values.companyName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.companyName
                ? formik.errors.companyName
                : undefined
            }
            disabled={formik.isSubmitting}
          />
          <Input
            id="nip"
            name="nip"
            type="text"
            label="NIP / Tax Number"
            placeholder="NIP / Tax Number"
            value={formik.values.nip}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.nip ? formik.errors.nip : undefined}
            disabled={formik.isSubmitting}
          />
        </div>
      )}

      <Input
        id="name"
        name="name"
        type="text"
        label="Full name"
        placeholder="Full name"
        value={formik.values.name}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.name ? formik.errors.name : undefined}
        disabled={formik.isSubmitting}
      />

      <Input
        id="email"
        name="email"
        type="email"
        label="Email address"
        placeholder="Email address"
        value={formik.values.email}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.email ? formik.errors.email : undefined}
        disabled={formik.isSubmitting}
      />

      <PhoneInputComponent
        label="Phone"
        placeholder="Phone with country code"
        value={formik.values.phone}
        onChange={(value) => formik.setFieldValue("phone", value)}
        onBlur={() => formik.setFieldTouched("phone", true)}
        error={formik.errors.phone}
        touched={formik.touched.phone}
        disabled={formik.isSubmitting}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="Password"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.password ? formik.errors.password : undefined}
          disabled={formik.isSubmitting}
        />
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          placeholder="Confirm password"
          value={formik.values.confirmPassword}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={
            formik.touched.confirmPassword
              ? formik.errors.confirmPassword
              : undefined
          }
          disabled={formik.isSubmitting}
        />
      </div>

      {isBusiness && (
        <p className="p-3.5 rounded-xl bg-accent-light/25 text-accent-dark text-[13px] font-medium leading-[18px]">
          We review business details. Until approved, you can use the account as
          an individual.
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full mt-1"
        isLoading={formik.isSubmitting}
        iconLeft={<UserPlus strokeWidth={2} />}
      >
        Create account
      </Button>

      <p className="text-center text-[15px] leading-[22px] text-gray-600 pt-1">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-bold text-brand-blue hover:text-brand-blue-dark"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
};

export default RegisterForm;
