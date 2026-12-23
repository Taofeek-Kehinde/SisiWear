// src/app/not-found.tsx

import React from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-3 py-20 text-center">
      <div className="h-16 w-16 rounded-full bg-luxe-pink-soft flex items-center justify-center mx-auto mb-4">
        <SearchX className="h-8 w-8 text-luxe-pink" aria-hidden="true" />
      </div>
      <h1 className="font-script text-3xl text-luxe-pink">Page Not Found</h1>
      <p className="text-xs text-luxe-muted mt-2">
        The page you are looking for does not exist.
      </p>
      <div className="mt-5">
        <Link href="/">
          <Button>Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}