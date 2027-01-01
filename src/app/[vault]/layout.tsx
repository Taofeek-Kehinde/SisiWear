// src/app/[vault]/layout.tsx

import React from "react";
import { connection } from "next/server";

export default async function VaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  return <div className="min-h-dvh bg-luxe-cream">{children}</div>;
}