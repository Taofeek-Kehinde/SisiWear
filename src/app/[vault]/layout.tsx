// src/app/[vault]/layout.tsx

import React from "react";

export default function VaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-dvh bg-luxe-cream">{children}</div>;
}