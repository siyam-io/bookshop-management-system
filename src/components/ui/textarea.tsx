"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const generatedId = React.useId();
    const textareaId = id || generatedId;

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-medium uppercase tracking-wider text-[#4A453F] dark:text-[#A8A39B]"
          >
            {label}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          className={cn(
            "flex min-h-[88px] w-full rounded-md border border-[#D8D1C5] bg-white px-3 py-2 text-sm text-[#181614] placeholder:text-[#9A938A] focus:border-[#8C3B2B] focus:outline-none focus:ring-1 focus:ring-[#8C3B2B] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2E3238] dark:bg-[#1B1D20] dark:text-[#F1EFEA] dark:placeholder:text-[#6E6B65] dark:focus:border-[#C86B56] dark:focus:ring-[#C86B56]",
            error && "border-red-600 focus:border-red-600 focus:ring-red-600",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
