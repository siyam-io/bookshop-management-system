import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded bg-[#EAE4DA] dark:bg-[#262A30]",
        className
      )}
    />
  );
}
