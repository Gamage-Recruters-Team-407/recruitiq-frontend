import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { CircleCheck, TriangleAlert, CircleAlert, Info } from "lucide-react";
import { tones } from "./Badge";
const icons = {
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleAlert,
  information: Info,
};
export type Status = keyof typeof icons;
export function Alert({
  variant = "information",
  className,
  children,
  ...props
}: ComponentProps<"div"> & { variant?: Status }) {
  const Icon = icons[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-lg p-4 text-sm",
        tones[variant],
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className="size-icon-md shrink-0" />
      <div className="min-w-0 flex-1 wrap-anywhere">{children}</div>
    </div>
  );
}
