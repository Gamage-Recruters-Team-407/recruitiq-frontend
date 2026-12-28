import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { LoaderCircle } from "lucide-react";
export function Spinner({
  className,
  label = "Loading",
  ...props
}: ComponentProps<"span"> & { label?: string }) {
  return (
    <span
      role="status"
      className={cn("inline-flex size-icon-md", className)}
      {...props}
    >
      <LoaderCircle
        aria-hidden
        className="size-full motion-safe:animate-spin"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
