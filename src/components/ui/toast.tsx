"use client";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useToastStore } from "@/store/toast";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const { toasts, dismiss } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="no-print fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          className={cn(
            "flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg bg-white dark:bg-[#1B1D20]",
            item.variant === "success" && "border-emerald-300 dark:border-emerald-800",
            item.variant === "error" && "border-red-300 dark:border-red-800",
            item.variant === "info" && "border-[#D8D1C5] dark:border-[#2E3238]"
          )}
        >
          {item.variant === "success" && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" strokeWidth={1.75} />
          )}
          {item.variant === "error" && (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700 dark:text-red-400" strokeWidth={1.75} />
          )}
          {item.variant === "info" && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#181614] dark:text-[#F1EFEA]">
              {item.title}
            </p>
            {item.description && (
              <p className="mt-0.5 text-xs text-[#78716A] dark:text-[#9B968E]">
                {item.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            className="text-[#78716A] hover:text-[#181614] dark:hover:text-[#F1EFEA]"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      ))}
    </div>
  );
}
