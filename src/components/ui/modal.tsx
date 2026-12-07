"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
}: ModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sizes = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#141517]/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative z-10 w-full rounded-lg border border-[#E5DFD5] bg-white shadow-xl dark:border-[#2E3238] dark:bg-[#1B1D20] max-h-[90vh] flex flex-col",
          sizes[size]
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EDE8DF] px-5 py-4 dark:border-[#262A30]">
          <div>
            <h2 className="font-serif text-lg font-medium text-[#181614] dark:text-[#F1EFEA]">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-[#78716A] dark:text-[#9B968E]">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#78716A] hover:bg-[#F3EFE8] hover:text-[#181614] dark:text-[#9B968E] dark:hover:bg-[#23262A] dark:hover:text-[#F1EFEA]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
