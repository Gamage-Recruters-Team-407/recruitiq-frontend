"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  History,
  Layers,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import {
  useMockSession,
  useRoleCapabilities,
} from "../../hooks/mock-session";
import { getEvaluationById } from "../../services";
import { EvaluationApiError, type CandidateEvaluation } from "../../types";
import { BlindModeBanner, CandidateLabel } from "../blind/CandidateLabel";
import { MaskedField } from "../blind/MaskedField";
import { AdvisoryDisclaimer } from "../common/AdvisoryDisclaimer";
import { DevRoleSwitcher } from "../common/DevRoleSwitcher";
import { AiGeneratedTag, HumanTag } from "../common/SourceTag";
import { VersionLabels } from "../common/VersionLabels";
import { ConfidenceGauge } from "../confidence/ConfidenceGauge";
import { DeepReviewBanner } from "../confidence/DeepReviewBanner";
import { EvidenceDrawer } from "../evidence/EvidenceDrawer";
import type { EvidenceSelection } from "../evidence/EvidenceLink";
import { FindingsPanel } from "../findings/FindingsPanel";
import { OutdatedBadge } from "../leaderboard/OutdatedBadge";
import { TierBadge } from "../leaderboard/TierBadge";
import { ProficiencyTable } from "../proficiency/ProficiencyTable";
import { DimensionGrid } from "./DimensionGrid";
import { ExecutiveSummary } from "./ExecutiveSummary";

export function EvaluationDetailClient({
  evaluationId,
}: {
  evaluationId: string;
}) {
  const { user } = useMockSession();
  const [evidenceSelection, setEvidenceSelection] =
    useState<EvidenceSelection | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = `${evaluationId}|${user.role}|${user.userId}|${reloadTick}`;
  const [result, setResult] = useState<{
    key: string;
    data: CandidateEvaluation | null;
    error: EvaluationApiError | null;
  }>({ key: "", data: null, error: null });

  const loading = result.key !== requestKey;
  const evaluation = result.key === requestKey ? result.data : null;
  const error = result.key === requestKey ? result.error : null;

  const capabilities = useRoleCapabilities({
    isLocked: evaluation?.locked_at !== null && evaluation?.locked_at !== undefined,
    serverCapabilities: evaluation?.capabilities,
  });

  useEffect(() => {
    let active = true;

    getEvaluationById(evaluationId, user)
      .then((res) => {
        if (!active) return;
        setResult({ key: requestKey, data: res, error: null });
      })
      .catch((err: unknown) => {
        if (!active) return;
        const mapped =
          err instanceof EvaluationApiError
            ? err
            : new EvaluationApiError({
                status: 500,
                code: "UNKNOWN",
                message: String(err),
                referenceId: "EVAL-ERR-500",
                kind: "SERVER_ERROR",
                userMessage: "Unable to load candidate evaluation.",
              });
        setResult({ key: requestKey, data: null, error: mapped });
      });

    return () => {
      active = false;
    };
  }, [evaluationId, user, requestKey]);

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading candidate evaluation"
        className="mx-auto max-w-7xl space-y-6 p-6"
      >
        <DevRoleSwitcher />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !evaluation) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        <DevRoleSwitcher />
        <ErrorState
          title={
            error?.status === 403
              ? "Access denied"
              : error?.status === 404
                ? "Evaluation not found"
                : "Unable to load evaluation"
          }
          description={
            error
              ? `${error.userMessage} (Reference ID: ${error.referenceId})`
              : "The requested evaluation could not be loaded."
          }
          action={
            <div className="flex flex-wrap gap-2">
              <Link
                href="/recruiter/rankings"
                className="rq-focus inline-flex items-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-secondary"
              >
                Back to Candidate Rankings
              </Link>
              {error && error.status >= 500 && (
                <Button onClick={() => setReloadTick((n) => n + 1)}>
                  Retry
                </Button>
              )}
            </div>
          }
        />
      </div>
    );
  }

  const isLocked = evaluation.locked_at !== null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <DevRoleSwitcher />

      {/* Top Navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/recruiter/jobs/${encodeURIComponent(evaluation.job_id)}/rankings`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          Back to {evaluation.job_title} leaderboard
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {capabilities.can_view_history && (
            <Link
              href={`/recruiter/evaluations/${encodeURIComponent(evaluation.evaluation_id)}/history`}
              className="rq-focus inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-secondary"
            >
              <History aria-hidden className="h-3.5 w-3.5" />
              View history
            </Link>
          )}

          {!capabilities.is_audit_view && (
            <Link
              href={`/recruiter/applications/${encodeURIComponent(evaluation.application_id)}/decision-profile`}
              className="rq-focus inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-secondary"
            >
              <Layers aria-hidden className="h-3.5 w-3.5" />
              Decision profile
            </Link>
          )}
        </div>
      </div>

      {/* Role / Lifecycle Banners */}
      {capabilities.is_audit_view && (
        <Alert variant="information">
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden className="h-4 w-4 shrink-0" />
            <span>
              <strong>Super Admin Audit View:</strong> Read-only access per SRS
              §12.6. Suggested interview questions and override controls are
              disabled in audit mode.
            </span>
          </div>
        </Alert>
      )}

      {isLocked && (
        <Alert variant="information">
          <div className="flex items-center gap-2">
            <Lock aria-hidden className="h-4 w-4 shrink-0" />
            <span>
              <strong>Evaluation Locked:</strong> The hiring decision is final (
              {new Date(evaluation.locked_at!).toLocaleDateString("en-GB")}).
              This AI scorecard and its override history are permanently
              read-only (§12.7).
            </span>
          </div>
        </Alert>
      )}

      <DeepReviewBanner
        show={evaluation.low_confidence_alert_flag}
        reasons={evaluation.confidence_reasons}
      />

      <AdvisoryDisclaimer />

      {/* Header Card: Identity + Compatibility Score vs Separate AI Confidence */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CandidateLabel
                    candidateLabel={evaluation.candidate_label}
                    fullName={evaluation.full_name}
                    blindModeActive={evaluation.blind_mode_applied}
                  />
                  <Badge variant="neutral">Rank #{evaluation.rank_position}</Badge>
                  <Badge variant="neutral">{evaluation.pipeline_stage}</Badge>
                  {evaluation.status === "OUTDATED_BENCHMARK" && (
                    <OutdatedBadge />
                  )}
                </div>

                <p className="text-sm text-muted">{evaluation.job_title}</p>

                <div className="flex flex-wrap items-center gap-2">
                  <BlindModeBanner
                    active={evaluation.blind_mode_applied}
                    unmaskStage={evaluation.unmask_stage}
                  />
                  {evaluation.academic_masked && (
                    <>
                      <MaskedField
                        label="Institution"
                        value={evaluation.institution}
                        masked={evaluation.academic_masked}
                      />
                      <MaskedField
                        label="Graduation year"
                        value={evaluation.graduation_year}
                        masked={evaluation.academic_masked}
                      />
                    </>
                  )}
                </div>
              </div>

              {/* Primary Compatibility Score (distinct from AI Confidence) */}
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-blue-900">
                    Compatibility Score
                  </span>
                  <AiGeneratedTag label="AI" />
                </div>
                <p className="mt-1 text-3xl font-bold tabular-nums text-blue-950">
                  {evaluation.composite_compatibility_score.toFixed(1)}%
                </p>
                <div className="mt-1.5 flex justify-end">
                  <TierBadge
                    tier={evaluation.match_tier}
                    capped={evaluation.rank_components_json.penalty_cap_applied}
                  />
                </div>
              </div>
            </div>

            {/* Existing Human Override Side-by-Side Banner (if overridden) */}
            {evaluation.human_override_flag && evaluation.latest_override && (
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50/70 p-3.5 text-sm">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <HumanTag label="Human Adjusted Rating" />
                    <span className="font-semibold text-amber-950">
                      {evaluation.latest_override.override_rating.replace(
                        "_",
                        " ",
                      )}
                    </span>
                    <span className="text-xs text-amber-900">
                      · Reason: {evaluation.latest_override.reason_label}
                    </span>
                  </div>
                  {evaluation.latest_override.commentary && (
                    <p className="text-xs text-amber-950">
                      “{evaluation.latest_override.commentary}”
                    </p>
                  )}
                  <p className="inline-flex items-center gap-1 text-xs text-amber-900/80">
                    <UserCheck aria-hidden className="h-3.5 w-3.5" />
                    Recorded by {evaluation.latest_override.overridden_by_name}{" "}
                    ({evaluation.latest_override.actor_role.replace("_", " ")}) ·
                    Original AI baseline preserved
                  </p>
                </div>
              </div>
            )}

            <VersionLabels evaluation={evaluation} />
          </CardContent>
        </Card>

        {/* Separate Reliability Card (FR-EVL-005) */}
        <ConfidenceGauge
          confidence={evaluation.evaluation_confidence}
          band={evaluation.confidence_band}
          reasons={evaluation.confidence_reasons}
        />
      </div>

      {/* 1. Executive Fit Summary (or §12.7 Fallback CV Preview) */}
      <ExecutiveSummary evaluation={evaluation} />

      {/* 2. Multi-Criteria 6-Dimension Scorecard */}
      <DimensionGrid
        dimensions={evaluation.dimension_scores_json}
        onInspectEvidence={setEvidenceSelection}
      />

      {/* 3. Strengths, Qualification Risks & Verification Flags */}
      <FindingsPanel
        strengths={evaluation.strengths_json}
        risksAndFlags={evaluation.risks_and_flags_json}
        onInspectEvidence={setEvidenceSelection}
      />

      {/* 4. Target vs Inferred Skill Proficiency Table */}
      <ProficiencyTable
        inferences={evaluation.proficiency_inferences_json}
        onInspectEvidence={setEvidenceSelection}
      />

      {/* Supporting Evidence Slide-Over Drawer (BR-011) */}
      <EvidenceDrawer
        selection={evidenceSelection}
        onClose={() => setEvidenceSelection(null)}
      />
    </div>
  );
}
