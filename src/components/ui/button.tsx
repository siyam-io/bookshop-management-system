"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#181614] text-[#FAF8F5] hover:bg-[#2F2B27] dark:bg-[#F1EFEA] dark:text-[#141517] dark:hover:bg-[#E2DFD7] border border-transparent",
      secondary:
        "bg-[#8C3B2B] text-white hover:bg-[#732F22] dark:bg-[#C86B56] dark:text-[#141517] dark:hover:bg-[#D77A65] border border-transparent",
      outline:
        "bg-transparent text-[#181614] dark:text-[#F1EFEA] border border-[#D8D1C5] dark:border-[#2E3238] hover:bg-[#F3EFE8] dark:hover:bg-[#23262A]",
      ghost:
        "bg-transparent text-[#4A453F] dark:text-[#A8A39B] hover:bg-[#F3EFE8] dark:hover:bg-[#23262A] hover:text-[#181614] dark:hover:text-[#F1EFEA] border border-transparent",
      danger:
        "bg-[#991B1B] text-white hover:bg-[#7F1D1D] dark:bg-[#DC2626] dark:hover:bg-[#B91C1C] border border-transparent",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs",
      md: "h-9 px-4 text-sm",
      lg: "h-11 px-6 text-sm",
      icon: "h-9 w-9 p-0",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] dark:focus-visible:ring-[#C86B56] disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
