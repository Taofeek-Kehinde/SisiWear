// src/components/ui/CurrentYear.tsx

"use client";

import React, { useEffect, useState } from "react";

export function CurrentYear() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (year === null) {
    return <span suppressHydrationWarning>&nbsp;</span>;
  }

  return <span suppressHydrationWarning>{year}</span>;
}