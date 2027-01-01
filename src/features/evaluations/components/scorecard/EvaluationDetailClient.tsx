"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileSearch,
  History,
  Layers,
  Lock,
  PenLine,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import {
  useMockSession,
  useRoleCapabilities,
} from "../../hooks/mock-session";
import { getEvaluationById } from "../../services";
import { EvaluationApiError, type CandidateEvaluation } from "../../types";
import {
  formatConfidencePercent,
  getCandidateAvatarText,
} from "../../utils";
import { BlindModeBanner, CandidateLabel } from "../blind/CandidateLabel";
import { MaskedField } from "../blind/MaskedField";
import { AdvisoryDisclaimer } from "../common/AdvisoryDisclaimer";
import { EvaluationShell } from "../common/EvaluationShell";
import { HumanTag } from "../common/SourceTag";
import { VersionLabels } from "../common/VersionLabels";
import { DeepReviewBanner } from "../confidence/DeepReviewBanner";
import { EvidenceDrawer } from "../evidence/EvidenceDrawer";
import type { EvidenceSelection } from "../evidence/EvidenceLink";
import { FindingsPanel } from "../findings/FindingsPanel";
import { OutdatedBadge } from "../leaderboard/OutdatedBadge";
import { TierBadge } from "../leaderboard/TierBadge";
import { OverrideDialog } from "../override/OverrideDialog";
import { ProficiencyTable } from "../proficiency/ProficiencyTable";
import { QuestionsPanel } from "../questions/QuestionsPanel";
import { DimensionGrid } from "./DimensionGrid";
import { ExecutiveSummary } from "./ExecutiveSummary";

type BottomTab =
  | "EVIDENCE"
  | "STRENGTHS"
  | "PROFICIENCY"
  | "QUESTIONS";

const QUOTE_ACCENTS = [
  "border-l-[#14B8A6]",
  "border-l-[#2563EB]",
  "border-l-[#8B5CF6]",
];

/**
 * Figma Frame 486:85 ("Evaluation Scorecard") combined with all SRS FR-EVL-001..007 controls.
 */
export function EvaluationDetailClient({
  evaluationId,
}: {
  evaluationId: string;
}) {
  const { user } = useMockSession();
  const [evidenceSelection, setEvidenceSelection] =
    useState<EvidenceSelection | null>(null);
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<BottomTab>("EVIDENCE");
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
    isLocked:
      evaluation?.locked_at !== null && evaluation?.locked_at !== undefined,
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

  const uniqueEvidenceRefs = useMemo(() => {
    if (!evaluation) return [];
    const seen = new Map<string, CandidateEvaluation["dimension_scores_json"][number]["evidence_refs"][number]>();
    for (const dim of evaluation.dimension_scores_json) {
      for (const ref of dim.evidence_refs) {
        if (!seen.has(ref.evidence_id)) seen.set(ref.evidence_id, ref);
      }
    }
    for (const str of evaluation.strengths_json) {
      for (const ref of str.evidence_refs) {
        if (!seen.has(ref.evidence_id)) seen.set(ref.evidence_id, ref);
      }
    }
    return Array.from(seen.values());
  }, [evaluation]);

  const isLocked = evaluation?.locked_at !== null && evaluation?.locked_at !== undefined;

  const headerRight = evaluation ? (
    <>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3 py-1.5 text-xs font-semibold text-[#0F766E]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
        Audit Ready
      </span>

      {(capabilities.can_override ||
        (isLocked &&
          (user.role === "RECRUITER" ||
            user.role === "HIRING_MANAGER" ||
            user.role === "COMPANY_ADMIN"))) && (
        <button
          type="button"
          disabled={isLocked || !capabilities.can_override}
          onClick={() => setOverrideOpen(true)}
          title={
            isLocked
              ? "Evaluation locked after final hiring decision"
              : "Open quick override dialog"
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#101D36] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLocked ? (
            <Lock aria-hidden className="h-3.5 w-3.5" />
          ) : (
            <PenLine aria-hidden className="h-3.5 w-3.5" />
          )}
          {isLocked ? "Override Locked" : "Override AI"}
        </button>
      )}
    </>
  ) : null;

  if (loading) {
    return (
      <EvaluationShell
        title="Evaluation Scorecard"
        subtitle="Multi-criteria AI assessment & grounded CV evidence"
      >
        <div role="status" aria-label="Loading evaluation" className="space-y-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-40 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </EvaluationShell>
    );
  }

  if (error || !evaluation) {
    return (
      <EvaluationShell
        title="Evaluation Scorecard"
        subtitle="Multi-criteria AI assessment & grounded CV evidence"
      >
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
                href="/recruiter/dashboard"
                className="rq-focus inline-flex items-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-secondary"
              >
                Back to Dashboard
              </Link>
              {error && error.status >= 500 && (
                <Button onClick={() => setReloadTick((n) => n + 1)}>
                  Retry
                </Button>
              )}
            </div>
          }
        />
      </EvaluationShell>
    );
  }

  const confPct = Math.round(evaluation.evaluation_confidence * 100);
  const avatarText = getCandidateAvatarText(
    evaluation.candidate_label,
    evaluation.full_name,
    evaluation.blind_mode_applied,
  );

  return (
    <EvaluationShell
      title="Evaluation Scorecard"
      subtitle="Multi-criteria AI assessment & grounded CV evidence"
      headerRight={headerRight}
    >
      {/* Back breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/recruiter/jobs/${encodeURIComponent(evaluation.job_id)}/rankings`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0F172A]"
        >
          <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
          Back to {evaluation.job_title} leaderboard
        </Link>

        {capabilities.can_override && !isLocked && (
          <Link
            href={`/recruiter/evaluations/${encodeURIComponent(evaluation.evaluation_id)}/override`}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Open full Override & Review workspace →
          </Link>
        )}
      </div>

      {/* Role / Lifecycle Alerts */}
      {capabilities.is_audit_view && (
        <Alert variant="information">
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden className="h-4 w-4 shrink-0" />
            <span>
              <strong>Super Admin Audit View:</strong> Read-only access per SRS
              §12.6. Suggested interview questions and override controls are
              disabled.
            </span>
          </div>
        </Alert>
      )}

      {isLocked && (
        <Alert variant="information">
          <div className="flex items-center gap-2">
            <Lock aria-hidden className="h-4 w-4 shrink-0" />
            <span>
              <strong>Evaluation Locked:</strong> Final hiring decision recorded
              ({new Date(evaluation.locked_at!).toLocaleDateString("en-GB")}).
              Scorecard and override history are permanently read-only (§12.7).
            </span>
          </div>
        </Alert>
      )}

      <DeepReviewBanner
        show={evaluation.low_confidence_alert_flag}
        reasons={evaluation.confidence_reasons}
      />

      <AdvisoryDisclaimer />

      {/* Top Row: Candidate + AI Confidence Card (Left 7) + Dark Navy Composite Score Hero Card (Right 5) — exact Figma 486:85 */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Candidate & AI Confidence Index Card */}
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#2563EB] text-base font-bold text-white">
                {avatarText}
              </span>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CandidateLabel
                    candidateLabel={evaluation.candidate_label}
                    fullName={evaluation.full_name}
                    blindModeActive={evaluation.blind_mode_applied}
                  />
                  <TierBadge
                    tier={evaluation.match_tier}
                    capped={evaluation.rank_components_json.penalty_cap_applied}
                  />
                  {evaluation.status === "OUTDATED_BENCHMARK" && (
                    <OutdatedBadge />
                  )}
                </div>
                <p className="text-xs text-[#64748B]">
                  {evaluation.job_title} · Rank #{evaluation.rank_position} ·{" "}
                  {evaluation.pipeline_stage} · Grounded CV Rubric
                </p>
              </div>
            </div>

            <BlindModeBanner
              active={evaluation.blind_mode_applied}
              unmaskStage={evaluation.unmask_stage}
            />
          </div>

          {evaluation.academic_masked && (
            <div className="flex flex-wrap gap-3">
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
            </div>
          )}

          {/* Inset AI Confidence Index Box (exact Figma 486:85 layout, separate from Compatibility Score) */}
          <div className="space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#0F172A]">
                AI Confidence Index
              </span>
              <span
                className={`font-bold tabular-nums ${
                  evaluation.low_confidence_alert_flag
                    ? "text-[#B45309]"
                    : "text-[#2563EB]"
                }`}
              >
                {formatConfidencePercent(evaluation.evaluation_confidence)} ·{" "}
                {uniqueEvidenceRefs.length} CV evidence points (
                {evaluation.confidence_band})
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full ${
                  evaluation.low_confidence_alert_flag
                    ? "bg-[#F59E0B]"
                    : "bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                }`}
                style={{ width: `${confPct}%` }}
              />
            </div>
            <p className="text-xs leading-relaxed text-[#475569]">
              {evaluation.confidence_reasons.join(" · ")}
            </p>
          </div>

          <VersionLabels evaluation={evaluation} />
        </div>

        {/* Right Dark Navy Composite Score Hero Card (exact Figma 486:85 visual, SRS-compliant advisory CTAs) */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#101D36] p-6 text-white shadow-md lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
              Composite Score
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-200">
              Rank #{evaluation.rank_position} · Req v
              {evaluation.requirement_version}
            </span>
          </div>

          <div className="my-5 flex items-end justify-between gap-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-5xl font-extrabold tabular-nums tracking-tight text-white">
                {evaluation.composite_compatibility_score.toFixed(1)}
              </span>
              <span className="text-base font-medium text-slate-400">/ 100</span>
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-400">Advisory Fit Tier</p>
              <p className="mt-0.5 text-lg font-bold text-[#14B8A6]">
                {evaluation.match_tier.replace("_", " ")}
              </p>
            </div>
          </div>

          {/* Human override indicator if present */}
          {evaluation.human_override_flag && evaluation.latest_override && (
            <div className="mb-4 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-amber-200">
                <UserCheck aria-hidden className="h-3.5 w-3.5" />
                <span>
                  Human Override:{" "}
                  {evaluation.latest_override.override_rating.replace("_", " ")}{" "}
                  ({evaluation.latest_override.reason_label})
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-amber-100/80">
                By {evaluation.latest_override.overridden_by_name} · AI baseline
                unchanged
              </p>
            </div>
          )}

          {/* Action Buttons (Advisory links — never Hire/Reject per BR-001) */}
          <div className="grid grid-cols-2 gap-3">
            {capabilities.can_view_decision_profile ? (
              <Link
                href={`/recruiter/applications/${encodeURIComponent(evaluation.application_id)}/decision-profile`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:bg-[#0D9488] hover:text-white"
              >
                <Layers aria-hidden className="h-3.5 w-3.5" />
                Decision Profile
              </Link>
            ) : (
              <span className="inline-flex items-center justify-center rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-400">
                {capabilities.is_audit_view ? "Audit Mode" : "Read-Only View"}
              </span>
            )}

            {capabilities.can_view_history ? (
              <Link
                href={`/recruiter/evaluations/${encodeURIComponent(evaluation.evaluation_id)}/history`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/20"
              >
                <History aria-hidden className="h-3.5 w-3.5" />
                View History
              </Link>
            ) : (
              <span className="inline-flex items-center justify-center rounded-xl bg-white/5 px-4 py-2.5 text-xs text-slate-500">
                History Restricted
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Existing Human Override Full Callout if overridden */}
      {evaluation.human_override_flag && evaluation.latest_override && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/70 px-5 py-4 text-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <HumanTag label="Human Adjusted Rating" />
              <span className="font-bold text-amber-950">
                {evaluation.latest_override.override_rating.replace("_", " ")}
              </span>
              <span className="text-xs text-amber-900">
                · {evaluation.latest_override.reason_label}
              </span>
            </div>
            {evaluation.latest_override.commentary && (
              <p className="text-xs italic text-amber-950">
                “{evaluation.latest_override.commentary}”
              </p>
            )}
          </div>
          <Badge variant="warning">
            Audit {evaluation.latest_override.audit_log_id}
          </Badge>
        </div>
      )}

      {/* Executive Fit Summary / §12.7 Fallback Preview */}
      <ExecutiveSummary evaluation={evaluation} />

      {/* 6-Dimension Multi-Criteria AI Scorecard */}
      <DimensionGrid
        dimensions={evaluation.dimension_scores_json}
        onInspectEvidence={setEvidenceSelection}
      />

      {/* Figma Frame 486:85 Bottom Tabbed Evidence / Findings / Proficiency / Questions Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
          <div
            role="tablist"
            aria-label="Evaluation details tabs"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F1F5F9] p-1 text-xs font-semibold"
          >
            {(
              [
                {
                  id: "EVIDENCE",
                  label: `CV Evidence (${uniqueEvidenceRefs.length})`,
                },
                {
                  id: "STRENGTHS",
                  label: `Strengths, Risks & Flags`,
                },
                {
                  id: "PROFICIENCY",
                  label: `Skill Proficiency (${evaluation.proficiency_inferences_json.length})`,
                },
                ...(capabilities.can_view_questions
                  ? [
                      {
                        id: "QUESTIONS" as const,
                        label: `Interview Questions (${evaluation.suggested_questions_json.length})`,
                      },
                    ]
                  : []),
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={activeTab === t.id}
                onClick={() => setActiveTab(t.id)}
                className={`rounded-lg px-3.5 py-2 transition-colors ${
                  activeTab === t.id
                    ? "bg-[#101D36] text-white shadow-xs"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-[#64748B]">
            Immutable evidence snapshot ·{" "}
            {new Date(evaluation.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>

        {/* Tab 1: Verbatim CV Evidence Quote Cards (exact Figma 486:85 3-column layout) */}
        {activeTab === "EVIDENCE" && (
          <div className="space-y-4">
            {uniqueEvidenceRefs.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#64748B]">
                No verbatim CV evidence snippets extracted for this evaluation
                state. Verify directly from the candidate CV snapshot.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {uniqueEvidenceRefs.map((ref, idx) => (
                  <div
                    key={ref.evidence_id}
                    className={`flex flex-col justify-between rounded-xl border border-[#E2E8F0] border-l-4 ${QUOTE_ACCENTS[idx % QUOTE_ACCENTS.length]} bg-[#F8FAFC] p-4`}
                  >
                    <blockquote className="text-xs italic leading-relaxed text-[#0F172A]">
                      “{ref.verbatim_snippet}”
                    </blockquote>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-[11px] text-[#64748B]">
                      <span className="truncate font-medium">
                        {ref.cv_section}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEvidenceSelection({
                            claim:
                              ref.job_criterion ??
                              `Evidence from ${ref.cv_section}`,
                            refs: [ref],
                          })
                        }
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                      >
                        <FileSearch className="h-3 w-3" />
                        Inspect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Strengths summary row underneath evidence */}
            {evaluation.strengths_json.length > 0 && (
              <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4]/70 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#166534]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Top Verified Strengths
                </p>
                <ul className="grid gap-2 text-xs text-[#0F172A] md:grid-cols-2">
                  {evaluation.strengths_json.slice(0, 4).map((s) => (
                    <li key={s.id} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A]" />
                      <span>{s.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Full Strengths, Qualification Risks & Verification Flags */}
        {activeTab === "STRENGTHS" && (
          <FindingsPanel
            strengths={evaluation.strengths_json}
            risksAndFlags={evaluation.risks_and_flags_json}
            onInspectEvidence={setEvidenceSelection}
          />
        )}

        {/* Tab 3: Contextual Skill Proficiency Table */}
        {activeTab === "PROFICIENCY" && (
          <ProficiencyTable
            inferences={evaluation.proficiency_inferences_json}
            onInspectEvidence={setEvidenceSelection}
          />
        )}

        {/* Tab 4: Suggested Role-Specific Interview Questions */}
        {activeTab === "QUESTIONS" && capabilities.can_view_questions && (
          <QuestionsPanel
            key={`${evaluation.evaluation_id}-${evaluation.suggested_questions_json.length}`}
            evaluationId={evaluation.evaluation_id}
            initialQuestions={evaluation.suggested_questions_json}
            canEditActions={
              capabilities.can_edit_questions ??
              (user.role === "RECRUITER" || user.role === "HIRING_MANAGER")
            }
            isLocked={isLocked}
          />
        )}
      </section>

      {/* Quick Override Modal */}
      <OverrideDialog
        open={overrideOpen}
        onClose={() => setOverrideOpen(false)}
        evaluation={evaluation}
        onSuccess={() => setReloadTick((n) => n + 1)}
      />

      {/* Supporting Evidence Slide-Over Drawer */}
      <EvidenceDrawer
        selection={evidenceSelection}
        onClose={() => setEvidenceSelection(null)}
      />
    </EvaluationShell>
  );
}
