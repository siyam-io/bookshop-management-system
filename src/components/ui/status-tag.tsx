import * as React from "react";
import { cn } from "@/lib/utils";

type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";

interface StatusTagProps {
  children: React.ReactNode;
  tone?: StatusTone;
  className?: string;
}

const tones: Record<StatusTone, string> = {
  neutral:
    "border-[#DDD6CA] bg-[#F5F2EC] text-[#4A453F] dark:border-[#32363D] dark:bg-[#23262A] dark:text-[#C5C0B8]",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  warning:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  danger:
    "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
  info:
    "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300",
};

export function StatusTag({ children, tone = "neutral", className }: StatusTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function getOrderStatusTone(status: string): StatusTone {
  switch (status) {
    case "DELIVERED":
    case "PAID":
    case "RECEIVED":
      return "success";
    case "PROCESSING":
    case "SHIPPED":
    case "ORDERED":
      return "info";
    case "PENDING":
      return "warning";
    case "CANCELLED":
    case "FAILED":
    case "REFUNDED":
      return "danger";
    default:
      return "neutral";
  }
}
