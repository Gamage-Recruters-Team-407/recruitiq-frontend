import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
export const tones = {
  primary: "bg-primary text-inverse",
  secondary: "bg-secondary text-inverse",
  success: "bg-success/10 text-success-text",
  warning: "bg-warning/15 text-warning-text",
  error: "bg-error/10 text-error-text",
  information: "bg-info/10 text-info-text",
  neutral: "bg-surface-secondary text-secondary-foreground",
};
export function Badge({
  variant = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { variant?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
        tones[variant],
        className,
      )}
      {...props}
    />
  );
}
