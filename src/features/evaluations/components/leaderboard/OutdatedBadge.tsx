import { ClockAlert } from "lucide-react";
import { Badge } from "@/components/ui";

export function OutdatedBadge({ count }: { count?: number }) {
  const label =
    count !== undefined && count > 0
      ? `Outdated Benchmark (${count})`
      : "Outdated Benchmark";

  return (
    <Badge
      variant="warning"
      className="inline-flex items-center gap-1"
      title="Job requirements changed since this evaluation was scored. Explicit Recruiter re-score required (BR-008)."
    >
      <ClockAlert aria-hidden className="h-3.5 w-3.5" />
      <span>{label}</span>
    </Badge>
  );
}
