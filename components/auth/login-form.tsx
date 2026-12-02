"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormik } from "formik";
import { z } from "zod";
import { AxiosError } from "axios";
import { Clock, LogIn } from "lucide-react";
import { useLogin } from "@/hooks/auth/use-auth";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { setPersistencePreference } from "@/utils/secure-storage";
import { loadPendingQuote } from "@/utils/pending-quote";

const loginSchema = z.object({
  identifier: z.string().min(1, "Email or phone number is required"),
  password: z.string().min(1, "Password is required"),
});

/**
 * Maps forced sign-out `reason` query params to a clear user-facing notice.
 */
const signOutMessage = (
  reason: string | null,
  details: string | null,
): string | null => {
  if (!reason) return null;

  switch (reason) {
    case "REVOKED":
    case "SESSION_REVOKED":
      return (
        details ||
        "You were signed out because your password changed. Please sign in again."
      );
    case "EXPIRED":
    case "SESSION_EXPIRED":
    case "NOT_FOUND":
      return "Your session expired. Please sign in again; we’ll take you back where you were.";
    case "REUSE_DETECTED":
      return "We ended your session for security reasons. Please sign in again.";
    case "USER_RESTRICTED":
      return details || "This account is not currently active.";
    default:
      return details || "Your session ended. Please sign in again.";
  }
};

/**
 * Customer sign-in form matching SignIn.dc.html.
 */
const LoginForm = () => {
  const { mutateAsync: login } = useLogin();
  const router = useRouter();
  const { addToast } = useToast();
  const searchParams = useSearchParams();

  const notice = signOutMessage(
    searchParams.get("reason"),
    searchParams.get("details"),
  );

  const formik = useFormik({
    initialValues: {
      identifier: "",
      password: "",
      rememberMe: false,
    },
    validate: (values) => {
      try {
        loginSchema.parse(values);
        return {};
      } catch (error: unknown) {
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
        setPersistencePreference(values.rememberMe ? "local" : "session");

        addToast({
          type: "info",
          title: "Signing in...",
          message: "Please wait while we verify your credentials.",
          duration: 2000,
        });

        await login({
          identifier: values.identifier,
          password: values.password,
        });

        const rawRedirect = new URLSearchParams(window.location.search).get(
          "redirect",
        );
        // Only allow local relative paths (reject protocol-relative `//` or external URLs).
        const hasPendingQuote = Boolean(loadPendingQuote());
        const safeRedirect =
          rawRedirect &&
          rawRedirect.startsWith("/") &&
          !rawRedirect.startsWith("//")
            ? rawRedirect
            : hasPendingQuote
              ? "/app/shipments/new?source=quote"
              : "/app/dashboard";
        router.push(safeRedirect);
      } catch (err) {
        const error = err as AxiosError<{ error: string; details?: string }>;

        let title = "Login Failed";
        let msg = "An unexpected error occurred.";

        if (error.response?.data) {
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

  return (
    <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
      {notice && (
        <div
          role="status"
          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-warning-bg text-warning-fg text-sm font-medium leading-5"
        >
          <Clock
            className="w-[18px] h-[18px] shrink-0 mt-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>{notice}</span>
        </div>
      )}

      <Input
        id="identifier"
        name="identifier"
        type="text"
        label="Email or phone number"
        placeholder="Email or phone number"
        value={formik.values.identifier}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={
          formik.touched.identifier ? formik.errors.identifier : undefined
        }
        disabled={formik.isSubmitting}
      />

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

      <div className="flex items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            id="rememberMe"
            name="rememberMe"
            checked={formik.values.rememberMe}
            onChange={formik.handleChange}
            className="h-4 w-4 rounded accent-brand-blue"
          />
          <span>Remember me for 7 days</span>
        </label>

        <Link
          href="/auth/forgot-password"
          className="text-sm font-semibold text-brand-blue hover:text-brand-blue-dark"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full mt-1"
        isLoading={formik.isSubmitting}
        iconLeft={<LogIn strokeWidth={2} />}
      >
        Sign in
      </Button>

      <p className="text-center text-[15px] leading-[22px] text-gray-600 pt-1">
        New to Momentum?{" "}
        <Link
          href="/register"
          className="font-bold text-brand-blue hover:text-brand-blue-dark"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
};

export default LoginForm;
