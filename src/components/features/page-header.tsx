import * as React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-[#E5DFD5] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-[#262A30]">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-tight text-[#181614] dark:text-[#F1EFEA]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-[#78716A] dark:text-[#9B968E]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
