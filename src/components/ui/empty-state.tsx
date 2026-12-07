import * as React from "react";
import { BookOpen } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#E5DFD5] bg-[#FAF8F5] text-[#78716A] dark:border-[#2E3238] dark:bg-[#23262A] dark:text-[#9B968E]">
        {icon || <BookOpen className="h-5 w-5" strokeWidth={1.5} />}
      </div>
      <h4 className="font-serif text-base font-medium text-[#181614] dark:text-[#F1EFEA]">
        {title}
      </h4>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#78716A] dark:text-[#9B968E]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
