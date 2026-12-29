import { TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui";

/**
 * FR-EVL-005: Displayed when evaluation_confidence is below the configured threshold (default 70%).
 * Never alters the candidate's rank or compatibility score.
 */
export function DeepReviewBanner({
  show,
  reasons,
}: {
  show: boolean;
  reasons: string[];
}) {
  if (!show) return null;

  return (
    <Alert variant="warning">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 font-semibold">
          <TriangleAlert aria-hidden className="h-4 w-4 shrink-0" />
          <span>Human Deep-Review Recommended</span>
        </div>
        <p className="text-xs">
          Evaluation confidence is below the review threshold. This flag does
          not penalize the candidate’s compatibility score or rank — please
          inspect the original CV directly.
        </p>
        {reasons.length > 0 && (
          <ul className="list-disc space-y-0.5 pl-4 text-xs">
            {reasons.map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        )}
      </div>
    </Alert>
  );
}
