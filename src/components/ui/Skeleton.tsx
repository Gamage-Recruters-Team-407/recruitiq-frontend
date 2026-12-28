import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn(
        "h-4 rounded-md bg-border motion-safe:animate-pulse",
        className,
      )}
      {...props}
    />
  );
}
