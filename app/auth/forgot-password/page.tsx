"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Mail, RotateCcw } from "lucide-react";
import { forgotPassword, resetPassword } from "@/api/auth";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/store/auth-store";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import logoLandscape from "@/public/images/logo-landscape.svg";

const readError = (error: unknown, fallback: string): string => {
  const body = (error as { response?: { data?: { error?: string } } })?.response
    ?.data;
  if (body?.error) return body.error;
  return error instanceof Error ? error.message : fallback;
};

/**
 * Two-step Forgot Password page matching ForgotPassword.dc.html.
 */
export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mismatchError, setMismatchError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();
  const router = useRouter();

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      await forgotPassword(email);
      addToast({
        title: "Success",
        message: "Check your email for the reset code.",
        type: "success",
      });
      setStep("reset");
    } catch (error: unknown) {
      addToast({
        title: "Error",
        message: readError(error, "Failed to send reset code"),
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setStep("request");
      return;
    }
    setIsLoading(true);
    try {
      await forgotPassword(email);
      addToast({
        title: "Code resent",
        message: "We sent a fresh reset code to your email.",
        type: "success",
      });
    } catch (error: unknown) {
      addToast({
        title: "Error",
        message: readError(error, "Failed to resend reset code"),
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMismatchError(null);
    if (!code || !newPassword) return;

    if (newPassword !== confirmPassword) {
      setMismatchError("The passwords don’t match yet.");
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword({ code, newPassword });
      useAuthStore.getState().logout();
      addToast({
        title: "Success",
        message: "Password reset successfully! You can now sign in.",
        type: "success",
      });
      router.push("/login");
    } catch (error: unknown) {
      addToast({
        title: "Error",
        message: readError(error, "Failed to reset password"),
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-6">
      <div className="w-full max-w-[460px] bg-white border border-gray-200 rounded-3xl p-8 md:p-9 shadow-xs flex flex-col gap-5">
        <Image
          src={logoLandscape}
          alt="Momentum Logistics Service"
          className="h-9 w-auto object-contain self-start"
          priority
        />

        {/* 2-step progress bar */}
        <div aria-hidden="true" className="grid grid-cols-2 gap-1.5">
          <span
            className={cn(
              "h-1 rounded-full",
              step === "request" ? "bg-brand-yellow" : "bg-brand-blue",
            )}
          />
          <span
            className={cn(
              "h-1 rounded-full",
              step === "reset" ? "bg-brand-yellow" : "bg-gray-200",
            )}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-gray-500">
            {step === "request" ? "Step 1 of 2" : "Step 2 of 2"}
          </span>
          <h1 className="font-sans text-[26px] font-bold leading-8 text-gray-900">
            {step === "request" ? "Reset your password" : "Set a new password"}
          </h1>
          <p className="text-[15px] leading-[22px] text-gray-600">
            {step === "request"
              ? "Enter your email address and we’ll send you a 6-digit code."
              : "Enter the code we sent to your email and your new password."}
          </p>
        </div>

        {step === "request" ? (
          <form onSubmit={handleRequest} className="flex flex-col gap-4">
            <Input
              id="email"
              name="email"
              type="email"
              label="Email address"
              placeholder="Email address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              disabled={!email}
              iconLeft={<Mail strokeWidth={2} />}
            >
              Send reset code
            </Button>

            <div className="flex justify-start pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-brand-blue-dark"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>Back to sign in</span>
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleReset} className="flex flex-col gap-4">
            <Input
              id="code"
              name="code"
              label="6-digit code"
              inputMode="numeric"
              placeholder="6-digit code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="text-center text-lg font-mono font-bold tracking-widest uppercase"
              disabled={isLoading}
              maxLength={6}
            />

            <PasswordInput
              id="newPassword"
              name="newPassword"
              label="New password (8+ characters)"
              placeholder="New password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setMismatchError(null);
              }}
              disabled={isLoading}
            />

            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm new password"
              placeholder="Confirm new password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setMismatchError(null);
              }}
              disabled={isLoading}
            />

            {mismatchError && (
              <p
                role="alert"
                className="px-3 py-2.5 rounded-[10px] bg-danger-bg text-danger-fg text-[13px] font-medium"
              >
                {mismatchError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              disabled={!code || !newPassword}
              iconLeft={<KeyRound strokeWidth={2} />}
            >
              Reset password
            </Button>

            <div className="flex items-center justify-between gap-2 pt-1 text-sm font-semibold">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-brand-blue hover:text-brand-blue-dark"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>Back to sign in</span>
              </Link>

              <button
                type="button"
                onClick={handleResend}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 text-brand-blue hover:text-brand-blue-dark cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>Resend code</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
