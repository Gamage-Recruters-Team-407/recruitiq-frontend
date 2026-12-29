"use client";

import { CheckCircle2, HelpCircle, ShieldAlert } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type {
  RisksAndFlags,
  StrengthItem,
  VerificationFlagCategory,
} from "../../types";
import { AiGeneratedTag } from "../common/SourceTag";
import { EvidenceLink, type EvidenceSelection } from "../evidence/EvidenceLink";

const FLAG_CATEGORY_LABELS: Record<VerificationFlagCategory, string> = {
  OVERLAPPING_DATES: "Overlapping dates",
  UNEXPLAINED_GAP: "Timeline gap",
  UNCONTEXTUALIZED_SKILL: "Skill without context",
  OTHER: "Verification item",
};

export function FindingsPanel({
  strengths,
  risksAndFlags,
  onInspectEvidence,
}: {
  strengths: StrengthItem[];
  risksAndFlags: RisksAndFlags;
  onInspectEvidence: (selection: EvidenceSelection) => void;
}) {
  return (
    <section
      aria-label="Strengths, qualification risks, and verification flags"
      className="grid gap-4 lg:grid-cols-3"
    >
      {/* Verified Strengths (max 5) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 aria-hidden className="h-4 w-4 text-emerald-700" />
            <CardTitle className="text-base">
              Verified Strengths ({strengths.length}/5)
            </CardTitle>
          </div>
          <AiGeneratedTag label="AI" />
        </CardHeader>
        <CardContent className="pt-0">
          {strengths.length === 0 ? (
            <p className="text-sm text-muted">
              No verified strengths available for this evaluation state.
            </p>
          ) : (
            <ul className="space-y-3">
              {strengths.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="space-y-1.5 rounded-lg border border-emerald-100 bg-emerald-50/40 p-3 text-sm"
                >
                  <p className="text-foreground">{item.text}</p>
                  <EvidenceLink
                    claim={item.text}
                    refs={item.evidence_refs}
                    onInspect={onInspectEvidence}
                  />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Neutral Qualification Risks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert aria-hidden className="h-4 w-4 text-amber-700" />
            <CardTitle className="text-base">
              Qualification Risks ({risksAndFlags.risks.length})
            </CardTitle>
          </div>
          <AiGeneratedTag label="AI" />
        </CardHeader>
        <CardContent className="pt-0">
          {risksAndFlags.risks.length === 0 ? (
            <p className="text-sm text-muted">
              No objective qualification alignment concerns identified.
            </p>
          ) : (
            <ul className="space-y-3">
              {risksAndFlags.risks.map((risk) => (
                <li
                  key={risk.id}
                  className="space-y-1.5 rounded-lg border border-amber-200/70 bg-amber-50/40 p-3 text-sm"
                >
                  <p className="text-foreground">{risk.text}</p>
                  <EvidenceLink
                    claim={risk.text}
                    refs={risk.evidence_refs}
                    onInspect={onInspectEvidence}
                  />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Factual Verification Flags (neutral, never punitive) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle aria-hidden className="h-4 w-4 text-blue-700" />
            <CardTitle className="text-base">
              Verification Flags ({risksAndFlags.verification_flags.length})
            </CardTitle>
          </div>
          <Badge variant="information">Human check</Badge>
        </CardHeader>
        <CardContent className="pt-0">
          {risksAndFlags.verification_flags.length === 0 ? (
            <p className="text-sm text-muted">
              No timeline or context ambiguities flagged for verification.
            </p>
          ) : (
            <ul className="space-y-3">
              {risksAndFlags.verification_flags.map((flag) => (
                <li
                  key={flag.id}
                  className="space-y-2 rounded-lg border border-blue-100 bg-blue-50/40 p-3 text-sm"
                >
                  <Badge variant="information">
                    {FLAG_CATEGORY_LABELS[flag.category]}
                  </Badge>
                  <p className="text-foreground">{flag.text}</p>
                  <EvidenceLink
                    claim={flag.text}
                    refs={flag.evidence_refs}
                    onInspect={onInspectEvidence}
                  />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
