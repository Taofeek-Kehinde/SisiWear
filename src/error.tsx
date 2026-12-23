// src/app/error.tsx

"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to server/monitoring later; never expose secrets
    console.error("App error:", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="max-w-md mx-auto px-3 py-20 text-center">
      <div className="h-16 w-16 rounded-full bg-luxe-pink-soft flex items-center justify-center mx-auto mb-4">
        <AlertTriangle className="h-8 w-8 text-luxe-pink" aria-hidden="true" />
      </div>
      <h1 className="font-script text-3xl text-luxe-pink">
        Something went wrong
      </h1>
      <p className="text-xs text-luxe-muted mt-2">
        Please try again. If the issue continues, contact customer care on
        WhatsApp.
      </p>
      <div className="mt-5">
        <Button
          onClick={reset}
          leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
        >
          Try Again
        </Button>
      </div>
    </div>
  );
}