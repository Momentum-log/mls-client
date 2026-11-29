"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, LayoutGrid, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Signed-in `/app/*` error boundary so any runtime failure inside a dashboard
 * screen recovers inside the app shell rather than crashing the whole tab.
 */
export default function CustomerAppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled customer app error:", error);
  }, [error]);

  return (
    <div className="py-12 flex items-center justify-center">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-3xl p-8 text-center flex flex-col items-center gap-4">
        <span className="w-12 h-12 rounded-[14px] bg-danger-bg text-danger-fg inline-flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h1 className="font-sans text-xl font-bold text-gray-900">
            This screen ran into an error
          </h1>
          <p className="text-sm text-gray-600">
            Your data is safe. Try reloading this view or head back to the
            dashboard.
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
          <Link href="/app/dashboard" className="flex-1">
            <Button
              variant="outline"
              size="md"
              iconLeft={<LayoutGrid strokeWidth={2} />}
              className="w-full"
            >
              Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
