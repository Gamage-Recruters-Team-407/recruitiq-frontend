import { Gauge } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { ConfidenceBand } from "../../types";
import { formatConfidencePercent } from "../../utils";

const BAND_META: Record<
  ConfidenceBand,
  { label: string; variant: "success" | "warning" | "error"; bar: string }
> = {
  HIGH: { label: "High reliability", variant: "success", bar: "bg-emerald-600" },
  MEDIUM: {
    label: "Medium reliability",
    variant: "warning",
    bar: "bg-amber-500",
  },
  LOW: { label: "Low reliability", variant: "error", bar: "bg-red-600" },
};

/**
 * Separate Evaluation Confidence gauge (FR-EVL-005).
 * Answers "How reliable is the evidence?" — visually separate from Compatibility Score.
 */
export function ConfidenceGauge({
  confidence,
  band,
  reasons,
}: {
  confidence: number;
  band: ConfidenceBand;
  reasons: string[];
}) {
  const meta = BAND_META[band];
  const pct = Math.round(confidence * 100);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <Gauge aria-hidden className="h-4 w-4 text-slate-600" />
          <CardTitle className="text-sm font-semibold">
            AI Evaluation Confidence
          </CardTitle>
        </div>
        <Badge variant={meta.variant}>{meta.label}</Badge>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-2xl font-bold tabular-nums text-foreground">
            {formatConfidencePercent(confidence)}
          </span>
          <span className="text-xs text-muted">
            Evidence reliability (separate from fit score)
          </span>
        </div>

        <div
          aria-hidden
          className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className={`h-full rounded-full ${meta.bar}`}
            style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
          />
        </div>

        {reasons.length > 0 && (
          <ul className="list-disc space-y-1 pl-4 text-xs text-muted">
            {reasons.map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
