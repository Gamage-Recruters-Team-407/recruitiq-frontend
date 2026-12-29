import { EyeOff } from "lucide-react";
import { Badge } from "@/components/ui";

/**
 * Renders the server-provided candidate identity.
 * In blind mode, full_name is omitted by the server so only candidate_label is rendered (AC-015).
 */
export function CandidateLabel({
  candidateLabel,
  fullName,
  blindModeActive,
}: {
  candidateLabel: string;
  fullName?: string;
  blindModeActive?: boolean;
}) {
  const showName = Boolean(fullName && !blindModeActive);

  return (
    <div className="flex flex-col">
      <span className="font-semibold text-foreground">
        {showName ? fullName : candidateLabel}
      </span>
      {showName ? (
        <span className="text-xs text-muted">{candidateLabel}</span>
      ) : (
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <EyeOff aria-hidden className="h-3 w-3" />
          Anonymous label
        </span>
      )}
    </div>
  );
}

export function BlindModeBanner({
  active,
  unmaskStage,
}: {
  active: boolean;
  unmaskStage: string;
}) {
  if (!active) return null;
  return (
    <Badge
      variant="information"
      className="inline-flex items-center gap-1.5"
      title={`Candidate identity is masked until the ${unmaskStage} stage`}
    >
      <EyeOff aria-hidden className="h-3.5 w-3.5" />
      <span>Blind screening active · identity revealed at {unmaskStage}</span>
    </Badge>
  );
}
