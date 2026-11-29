"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Root Next.js App Router error boundary.
 * Catches unexpected client-side runtime errors and offers a clean recovery path.
 */
export default function GlobalAppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled app error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6 bg-gray-50">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-3xl p-8 text-center flex flex-col items-center gap-4 shadow-xs">
        <span className="w-12 h-12 rounded-[14px] bg-danger-bg text-danger-fg inline-flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h1 className="font-sans text-xl font-bold text-gray-900">
            Something went wrong
          </h1>
          <p className="text-sm text-gray-600">
            An unexpected error occurred while loading this page. Try again or
            return home.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-1 w-full">
          <Button
            variant="primary"
            size="md"
            iconLeft={<RotateCcw strokeWidth={2} />}
            onClick={reset}
            className="flex-1"
          >
            Try again
          </Button>
          <Link href="/" className="flex-1">
            <Button
              variant="outline"
              size="md"
              iconLeft={<Home strokeWidth={2} />}
              className="w-full"
            >
              Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
