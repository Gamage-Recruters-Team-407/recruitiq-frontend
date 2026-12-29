import { Badge } from "@/components/ui";
import type { MatchTier } from "../../types";

const TIER_CONFIG: Record<
  MatchTier,
  { label: string; variant: "success" | "information" | "warning" | "error" }
> = {
  STRONG_FIT: { label: "Strong Fit", variant: "success" },
  GOOD_FIT: { label: "Good Fit", variant: "information" },
  PARTIAL_FIT: { label: "Partial Fit", variant: "warning" },
  LOW_FIT: { label: "Low Fit", variant: "error" },
};

export function TierBadge({
  tier,
  capped = false,
}: {
  tier: MatchTier | null;
  capped?: boolean;
}) {
  if (!tier) {
    return <Badge variant="neutral">Pending</Badge>;
  }
  const cfg = TIER_CONFIG[tier];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Badge variant={cfg.variant}>{cfg.label}</Badge>
      {capped && (
        <Badge
          variant="warning"
          title="Score capped due to missing high-priority mandatory skill"
        >
          Capped
        </Badge>
      )}
    </span>
  );
}
