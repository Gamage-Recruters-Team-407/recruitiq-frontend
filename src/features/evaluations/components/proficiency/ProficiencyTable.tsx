"use client";

import { ArrowRight } from "lucide-react";
import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import type {
  ConfidenceBand,
  ProficiencyInference,
  ProficiencyLevel,
  RecencyTag,
  SkillEvidenceStatus,
} from "../../types";
import { AiGeneratedTag } from "../common/SourceTag";
import { EvidenceLink, type EvidenceSelection } from "../evidence/EvidenceLink";

const LEVEL_LABELS: Record<ProficiencyLevel, string> = {
  BEGINNER_FAMILIAR: "Beginner / Familiar",
  INTERMEDIATE_WORKING: "Intermediate / Working",
  ADVANCED_PROFICIENT: "Advanced / Proficient",
  EXPERT_LEAD: "Expert / Lead",
};

const RECENCY_LABELS: Record<
  RecencyTag,
  { label: string; variant: "success" | "information" | "warning" | "neutral" }
> = {
  RECENT_2Y: { label: "Recent (≤2 yrs)", variant: "success" },
  MID_3_7Y: { label: "Mid (3–7 yrs)", variant: "information" },
  LEGACY_8Y_PLUS: { label: "Legacy (8+ yrs)", variant: "warning" },
  UNKNOWN: { label: "Unknown", variant: "neutral" },
};

const EVIDENCE_STATUS_CONFIG: Record<
  SkillEvidenceStatus,
  { label: string; variant: "success" | "warning" | "neutral" | "error" }
> = {
  EVIDENCED: { label: "Evidenced", variant: "success" },
  WEAK_EVIDENCE: { label: "Weak evidence", variant: "warning" },
  KEYWORD_ONLY: { label: "Keyword only", variant: "warning" },
  // BR-025: Never show NOT_EVIDENCED_IN_CV as "Missing"
  NOT_EVIDENCED_IN_CV: { label: "Not evidenced in CV", variant: "neutral" },
  CONFIRMED_MISSING: { label: "Confirmed missing", variant: "error" },
};

const CONFIDENCE_VARIANTS: Record<
  ConfidenceBand,
  { label: string; variant: "success" | "warning" | "error" }
> = {
  HIGH: { label: "High", variant: "success" },
  MEDIUM: { label: "Medium", variant: "warning" },
  LOW: { label: "Low", variant: "error" },
};

export function NotEvidencedBadge() {
  return (
    <Badge
      variant="neutral"
      title="Skill is not evidenced in the supplied CV snapshot. This is not proof of missing ability and must not be the sole basis for rejection (BR-025)."
    >
      Not evidenced in CV
    </Badge>
  );
}

export function ProficiencyTable({
  inferences,
  onInspectEvidence,
}: {
  inferences: ProficiencyInference[];
  onInspectEvidence: (selection: EvidenceSelection) => void;
}) {
  if (inferences.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Contextual skill proficiency inference"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            Skill Proficiency Depth (Target vs Inferred)
          </h2>
          <AiGeneratedTag />
        </div>
        <p className="text-xs text-muted">
          Skills marked <strong>Not evidenced in CV</strong> are not confirmed
          missing (BR-025).
        </p>
      </div>

      <Table aria-label="Skill proficiency comparison table">
        <TableHeader>
          <TableRow>
            <TableHead>Skill</TableHead>
            <TableHead>Target → Inferred</TableHead>
            <TableHead>Recency</TableHead>
            <TableHead>Evidence Status</TableHead>
            <TableHead>Justification</TableHead>
            <TableHead>Confidence</TableHead>
            <TableHead className="text-right">Evidence</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inferences.map((item) => {
            const recency = RECENCY_LABELS[item.recency_tag];
            const conf = CONFIDENCE_VARIANTS[item.confidence];
            const evStatus = EVIDENCE_STATUS_CONFIG[item.evidence_status];

            return (
              <TableRow key={item.skill_id}>
                <TableCell className="font-semibold text-foreground">
                  {item.skill_name}
                </TableCell>

                <TableCell>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="rounded bg-surface-secondary px-2 py-0.5 font-medium text-foreground">
                      {LEVEL_LABELS[item.target_level]}
                    </span>
                    <ArrowRight
                      aria-hidden
                      className="h-3.5 w-3.5 text-muted"
                    />
                    {item.inferred_level ? (
                      <span className="rounded bg-violet-50 px-2 py-0.5 font-semibold text-violet-900">
                        {LEVEL_LABELS[item.inferred_level]}
                      </span>
                    ) : (
                      <span className="text-muted">Not inferred</span>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  <Badge variant={recency.variant}>{recency.label}</Badge>
                </TableCell>

                <TableCell>
                  {item.evidence_status === "NOT_EVIDENCED_IN_CV" ? (
                    <NotEvidencedBadge />
                  ) : (
                    <Badge variant={evStatus.variant}>{evStatus.label}</Badge>
                  )}
                </TableCell>

                <TableCell className="max-w-xs text-xs leading-relaxed text-muted">
                  {item.justification}
                </TableCell>

                <TableCell>
                  <Badge variant={conf.variant}>{conf.label}</Badge>
                </TableCell>

                <TableCell className="text-right">
                  <EvidenceLink
                    claim={`${item.skill_name}: ${item.justification}`}
                    refs={item.evidence_refs}
                    onInspect={onInspectEvidence}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </section>
  );
}
