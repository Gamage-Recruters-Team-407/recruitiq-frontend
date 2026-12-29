import { TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui";
import type { ConfidenceBand } from "../../types";
import { formatConfidencePercent } from "../../utils";

const BAND_CONFIG: Record<
  ConfidenceBand,
  { label: string; variant: "success" | "warning" | "error" }
> = {
  HIGH: { label: "High", variant: "success" },
  MEDIUM: { label: "Medium", variant: "warning" },
  LOW: { label: "Low", variant: "error" },
};

/**
 * Displays AI Evaluation Confidence as a reliability measure strictly distinct from
 * the Compatibility Score (FR-EVL-005). Colour is always paired with text (WCAG 2.1 AA).
 */
export function ConfidenceChip({
  confidence,
  band,
  lowConfidenceAlert = false,
}: {
  confidence: number | null;
  band: ConfidenceBand | null;
  lowConfidenceAlert?: boolean;
}) {
  if (confidence === null || !band) {
    return <Badge variant="neutral">N/A</Badge>;
  }
  const cfg = BAND_CONFIG[band];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Badge variant={cfg.variant}>
        {cfg.label} · {formatConfidencePercent(confidence)}
      </Badge>
      {lowConfidenceAlert && (
        <span
          title="Human Deep-Review Recommended: low evaluation confidence"
          aria-label="Human Deep-Review Recommended"
          className="inline-flex items-center text-amber-700"
        >
          <TriangleAlert aria-hidden className="h-4 w-4" />
        </span>
      )}
    </span>
  );
}
