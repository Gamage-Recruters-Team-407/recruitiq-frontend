import type { MatchTier, OverrideRating } from "../../types";
import { AiGeneratedTag, HumanTag } from "../common/SourceTag";
import { TierBadge } from "../leaderboard/TierBadge";

export const OVERRIDE_RATING_LABELS: Record<OverrideRating, string> = {
  STRONG_FIT: "Strong Fit",
  GOOD_FIT: "Good Fit",
  HOLD: "Hold",
  NOT_SUITABLE: "Not Suitable",
};

/**
 * Side-by-side comparison preserving the immutable AI baseline alongside the human adjusted rating (FR-EVL-007).
 */
export function ScoreComparison({
  aiScore,
  aiTier,
  penaltyCapApplied,
  humanRating,
}: {
  aiScore: number;
  aiTier: MatchTier;
  penaltyCapApplied?: boolean;
  humanRating: OverrideRating | null;
}) {
  return (
    <div
      aria-label="AI baseline versus human adjusted rating comparison"
      className="grid gap-3 sm:grid-cols-2"
    >
      <div className="rounded-lg border border-violet-200 bg-violet-50/60 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-violet-900">
            AI Baseline (Unchanged)
          </span>
          <AiGeneratedTag label="AI" />
        </div>
        <p className="mt-2 text-2xl font-bold tabular-nums text-violet-950">
          {aiScore.toFixed(1)}%
        </p>
        <div className="mt-1.5">
          <TierBadge tier={aiTier} capped={penaltyCapApplied} />
        </div>
      </div>

      <div className="rounded-lg border border-amber-300 bg-amber-50/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-amber-900">
            Human Adjusted Rating
          </span>
          <HumanTag label="Human" />
        </div>
        <p className="mt-2 text-xl font-bold text-amber-950">
          {humanRating
            ? OVERRIDE_RATING_LABELS[humanRating]
            : "Select a rating below"}
        </p>
        <p className="mt-1.5 text-xs text-amber-900/80">
          Stored as a separate append-only audit entry
        </p>
      </div>
    </div>
  );
}
