import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { CircleAlert as Icon } from "lucide-react";
export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid justify-items-center gap-3 rounded-card bg-surface p-8 text-center",
        className,
      )}
    >
      <Icon aria-hidden className="size-icon-lg text-error-text" />
      <div role="alert">
        <h3 className="type-h4">{title}</h3>
        {description && <p className="type-helper">{description}</p>}
      </div>
      {action}
    </div>
  );
}
