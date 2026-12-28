import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { Inbox as Icon } from "lucide-react";
export function EmptyState({
  title = "No results",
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
      <Icon aria-hidden className="size-icon-lg text-muted" />
      <div role="status">
        <h3 className="type-h4">{title}</h3>
        {description && <p className="type-helper">{description}</p>}
      </div>
      {action}
    </div>
  );
}
