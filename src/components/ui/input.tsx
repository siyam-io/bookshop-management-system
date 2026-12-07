"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium uppercase tracking-wider text-[#4A453F] dark:text-[#A8A39B]"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            "flex h-9 w-full rounded-md border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm text-[#181614] placeholder:text-[#9A938A] focus:border-[#8C3B2B] focus:outline-none focus:ring-1 focus:ring-[#8C3B2B] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2E3238] dark:bg-[#1B1D20] dark:text-[#F1EFEA] dark:placeholder:text-[#6E6B65] dark:focus:border-[#C86B56] dark:focus:ring-[#C86B56]",
            error && "border-red-600 focus:border-red-600 focus:ring-red-600",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        {!error && hint && (
          <p className="text-xs text-[#78716A] dark:text-[#8E8A84]">{hint}</p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";
