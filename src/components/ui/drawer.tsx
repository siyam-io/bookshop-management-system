"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  side?: "right" | "left";
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  side = "right",
}: DrawerProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-[#141517]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative z-10 flex h-full w-full max-w-md flex-col border-[#E5DFD5] bg-[#FAF8F5] shadow-2xl dark:border-[#2E3238] dark:bg-[#1B1D20]",
          side === "right" ? "ml-auto border-l" : "mr-auto border-r"
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5DFD5] px-5 py-4 dark:border-[#2A2E34]">
          <div>
            <h2 className="font-serif text-lg font-medium text-[#181614] dark:text-[#F1EFEA]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#78716A] dark:text-[#9B968E]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#78716A] hover:bg-[#EAE4DA] hover:text-[#181614] dark:text-[#9B968E] dark:hover:bg-[#23262A] dark:hover:text-[#F1EFEA]"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <div className="border-t border-[#E5DFD5] bg-white px-5 py-4 dark:border-[#2A2E34] dark:bg-[#141517]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
