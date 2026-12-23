// src/components/ui/Button.tsx

"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { clsx } from "clsx";

type ButtonVariant = "primary" | "gold" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-luxe-pink text-white hover:bg-luxe-pink-dark active:bg-luxe-pink-dark border border-transparent",
  gold:
    "bg-luxe-gold text-white hover:bg-[#B3913F] active:bg-[#A17F32] border border-transparent",
  outline:
    "bg-white text-luxe-ink border border-luxe-border hover:border-luxe-pink hover:text-luxe-pink",
  ghost:
    "bg-transparent text-luxe-ink hover:bg-luxe-pink-soft border border-transparent",
  danger:
    "bg-luxe-red text-white hover:bg-[#a81f1f] border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "text-xs px-3 py-1.5 rounded-lg",
  md: "text-sm px-4 py-2.5 rounded-xl",
  lg: "text-base px-6 py-3.5 rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  children,
  disabled,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={clsx(
        "inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 select-none",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-luxe-pink/40",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        isDisabled && "opacity-60 cursor-not-allowed",
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!loading && rightIcon ? rightIcon : null}
    </button>
  );
}