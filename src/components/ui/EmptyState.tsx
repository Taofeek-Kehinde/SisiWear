// src/components/ui/EmptyState.tsx

import React from "react";
import { LucideIcon, PackageOpen } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-white rounded-2xl border border-luxe-border">
      <div className="h-14 w-14 rounded-full bg-luxe-pink-soft flex items-center justify-center mb-4">
        <Icon className="h-7 w-7 text-luxe-pink" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-luxe-ink">{title}</h3>
      {description ? (
        <p className="text-sm text-luxe-muted mt-1 max-w-sm">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}