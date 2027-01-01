"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge, Button, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import { getDecisionProfile } from "../../services";
import { EvaluationApiError, type DecisionProfileResponse } from "../../types";
import { formatConfidencePercent } from "../../utils";
import { CandidateLabel } from "../blind/CandidateLabel";
import { EvaluationShell } from "../common/EvaluationShell";
import { AiGeneratedTag, HumanTag } from "../common/SourceTag";
import { TierBadge } from "../leaderboard/TierBadge";

const RECOMMENDATION_LABELS = {
  STRONG_PROCEED: { label: "Strong Proceed", variant: "success" as const },
  PROCEED: { label: "Proceed", variant: "success" as const },
  HOLD: { label: "Hold", variant: "warning" as const },
  DO_NOT_PROCEED: { label: "Do Not Proceed", variant: "error" as const },
};

/**
 * FR-EVL-008: Candidate Decision Profile (Phase 5) styled in the RecruitIQ Figma design system.
 * Displays 4 visually distinct blocks (3 violet/teal AI screening cards + 1 distinct amber Human Interview Panel card).
 * AI and human scores are NEVER blended into one number.
 */
export function DecisionProfileClient({
  applicationId,
}: {
  applicationId: string;
}) {
  const { user } = useMockSession();
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = `dp|${applicationId}|${user.role}|${user.userId}|${reloadTick}`;
  const [result, setResult] = useState<{
    key: string;
    data: DecisionProfileResponse | null;
    error: EvaluationApiError | null;
  }>({ key: "", data: null, error: null });

  const loading = result.key !== requestKey;
  const profile = result.key === requestKey ? result.data : null;
  const error = result.key === requestKey ? result.error : null;

  useEffect(() => {
    let active = true;
    getDecisionProfile(applicationId, user)
      .then((res) => {
        if (active) setResult({ key: requestKey, data: res, error: null });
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
                referenceId: "DP-ERR-500",
                kind: "SERVER_ERROR",
                userMessage: "Unable to load Candidate Decision Profile.",
              });
        setResult({ key: requestKey, data: null, error: mapped });
      });
    return () => {
      active = false;
    };
  }, [applicationId, user, requestKey]);

  if (loading) {
    return (
      <EvaluationShell
        title="Candidate Decision Profile"
        subtitle="Consolidated AI screening & human interview panel view (FR-EVL-008)"
      >
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-64 rounded-2xl" />
          ))}
        </div>
      </EvaluationShell>
    );
  }

  if (error || !profile) {
    return (
      <EvaluationShell
        title="Candidate Decision Profile"
        subtitle="Consolidated AI screening & human interview panel view (FR-EVL-008)"
      >
        <ErrorState
          title={
            error?.status === 403
              ? "Access denied"
              : "Decision profile not found"
          }
          description={
            error
              ? `${error.userMessage} (Reference ID: ${error.referenceId})`
              : "The requested application decision profile was not found."
          }
          action={
            <div className="flex gap-2">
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

  return (
    <EvaluationShell
      title="Candidate Decision Profile"
      subtitle="Consolidated AI screening metrics & human interview panel ratings (FR-EVL-008)"
      headerRight={
        profile.ai_evaluation ? (
          <Link
            href={`/recruiter/evaluations/${encodeURIComponent(profile.ai_evaluation.evaluation_id)}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
            Full Scorecard
          </Link>
        ) : null
      }
    >
      {/* Candidate Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <CandidateLabel
              candidateLabel={profile.candidate_label}
              fullName={profile.full_name}
              blindModeActive={profile.blind_mode_applied}
            />
            <Badge variant="neutral">Req v{profile.requirement_version}</Badge>
            <Badge variant="information">{profile.pipeline_stage}</Badge>
          </div>
          <p className="text-xs text-[#64748B]">{profile.job_title}</p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs font-medium text-amber-950">
          <ShieldCheck aria-hidden className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            AI and human scores are shown separately and are never blended into
            one number.
          </span>
        </div>
      </section>

      {/* 4 Visually Distinct Blocks (2x2 Grid) */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* 1. AI Semantic Match Score (DEV-15) */}
        <section className="flex flex-col justify-between rounded-2xl border border-violet-200 bg-white p-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers aria-hidden className="h-4 w-4 text-violet-700" />
                <h2 className="text-sm font-bold text-[#0F172A]">
                  1. AI Semantic Match Score
                </h2>
              </div>
              <AiGeneratedTag label="AI · DEV-15" />
            </div>

            {profile.semantic_match ? (
              <>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-3xl font-extrabold tabular-nums text-violet-950">
                      {profile.semantic_match.composite_score.toFixed(1)}%
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Mandatory skills:{" "}
                      <strong className="text-[#0F172A]">
                        {profile.semantic_match.mandatory_met_count}/
                        {profile.semantic_match.mandatory_total_count}
                      </strong>
                    </p>
                  </div>
                  <TierBadge tier={profile.semantic_match.match_tier} />
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  {[
                    {
                      label: "Skills",
                      score: profile.semantic_match.score_skills,
                    },
                    {
                      label: "Experience",
                      score: profile.semantic_match.score_experience,
                    },
                    {
                      label: "Domain",
                      score: profile.semantic_match.score_domain,
                    },
                    {
                      label: "Education",
                      score: profile.semantic_match.score_education,
                    },
                  ].map((p) => (
                    <div
                      key={p.label}
                      className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2"
                    >
                      <span className="text-[#64748B]">{p.label}</span>
                      <span className="font-bold tabular-nums text-[#0F172A]">
                        {p.score}%
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                title="Not yet available"
                description="Semantic matching has not completed for this application."
              />
            )}
          </div>

          {profile.semantic_match && (
            <footer className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3 text-[11px] text-[#64748B]">
              <span>Model: {profile.semantic_match.model_version}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(
                  profile.semantic_match.computed_at,
                ).toLocaleDateString("en-GB")}
              </span>
            </footer>
          )}
        </section>

        {/* 2. AI Competency Evaluation Summary (DEV-16) */}
        <section className="flex flex-col justify-between rounded-2xl border border-violet-200 bg-white p-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0F172A]">
                2. AI Competency Evaluation Summary
              </h2>
              <AiGeneratedTag label="AI · DEV-16" />
            </div>

            {profile.ai_evaluation ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <TierBadge tier={profile.ai_evaluation.match_tier} />
                  <Badge
                    variant={
                      profile.ai_evaluation.low_confidence_alert_flag
                        ? "warning"
                        : "information"
                    }
                  >
                    Confidence{" "}
                    {formatConfidencePercent(
                      profile.ai_evaluation.evaluation_confidence,
                    )}{" "}
                    ({profile.ai_evaluation.confidence_band})
                  </Badge>
                  {profile.ai_evaluation.human_override_flag && (
                    <Badge variant="warning">Human Overridden</Badge>
                  )}
                </div>

                {profile.ai_evaluation.executive_summary && (
                  <p className="text-xs leading-relaxed text-[#475569]">
                    {profile.ai_evaluation.executive_summary}
                  </p>
                )}

                {profile.ai_evaluation.top_strengths.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-[#0F172A]">
                    {profile.ai_evaluation.top_strengths.slice(0, 3).map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <EmptyState
                title="Not yet available"
                description="AI competency evaluation has not completed."
              />
            )}
          </div>

          {profile.ai_evaluation && (
            <footer className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3 text-[11px] text-[#64748B]">
              <Link
                href={`/recruiter/evaluations/${encodeURIComponent(profile.ai_evaluation.evaluation_id)}`}
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Open Evaluation v{profile.ai_evaluation.evaluation_version} →
              </Link>
              <span>
                {new Date(
                  profile.ai_evaluation.evaluated_at,
                ).toLocaleDateString("en-GB")}
              </span>
            </footer>
          )}
        </section>

        {/* 3. Skill Gap Readiness Index (DEV-17) */}
        <section className="flex flex-col justify-between rounded-2xl border border-violet-200 bg-white p-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0F172A]">
                3. Skill Gap Readiness Index
              </h2>
              <AiGeneratedTag label="AI · DEV-17" />
            </div>

            {profile.skill_gap ? (
              <>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-3xl font-extrabold tabular-nums text-[#0F766E]">
                      {profile.skill_gap.readiness_index_score}
                      <span className="text-base font-medium text-[#64748B]">
                        /100
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#0F172A]">
                      {profile.skill_gap.readiness_tier}
                    </p>
                  </div>
                  <Badge variant="information">
                    Mandatory {profile.skill_gap.mandatory_coverage_pct}%
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                  <div className="rounded-xl bg-[#FEE2E2]/60 p-3">
                    <p className="text-[10px] font-bold uppercase text-[#991B1B]">
                      Critical
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[#991B1B]">
                      {profile.skill_gap.critical_count}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FEF3C7]/70 p-3">
                    <p className="text-[10px] font-bold uppercase text-[#92400E]">
                      Moderate
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[#92400E]">
                      {profile.skill_gap.moderate_count}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-3">
                    <p className="text-[10px] font-bold uppercase text-slate-600">
                      Minor
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-slate-800">
                      {profile.skill_gap.minor_count}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <EmptyState
                title="Not yet available"
                description="Skill-gap analysis has not completed."
              />
            )}
          </div>

          {profile.skill_gap && (
            <footer className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3 text-[11px] text-[#64748B]">
              <span>Report: {profile.skill_gap.gap_report_id}</span>
              <span>
                {new Date(profile.skill_gap.analyzed_at).toLocaleDateString(
                  "en-GB",
                )}
              </span>
            </footer>
          )}
        </section>

        {/* 4. Human Interview Panel Score (DEV-21) — Visually Distinct Amber Human Styling */}
        <section className="flex flex-col justify-between rounded-2xl border-2 border-amber-300 bg-amber-50/40 p-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users aria-hidden className="h-4 w-4 text-amber-800" />
                <h2 className="text-sm font-bold text-amber-950">
                  4. Human Interview Panel Score
                </h2>
              </div>
              <HumanTag label="Human Panel · DEV-21" />
            </div>

            {profile.human_interview_panel ? (
              <>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-3xl font-extrabold tabular-nums text-amber-950">
                      {profile.human_interview_panel.overall_panel_score.toFixed(
                        1,
                      )}
                      <span className="text-base font-medium text-amber-800">
                        {" "}
                        / {profile.human_interview_panel.scale_max}.0
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-amber-900">
                      Aggregated from{" "}
                      <strong>
                        {profile.human_interview_panel.panelist_count}
                      </strong>{" "}
                      independent panelists
                    </p>
                  </div>

                  <Badge
                    variant={
                      RECOMMENDATION_LABELS[
                        profile.human_interview_panel.panel_recommendation
                      ].variant
                    }
                  >
                    {
                      RECOMMENDATION_LABELS[
                        profile.human_interview_panel.panel_recommendation
                      ].label
                    }
                  </Badge>
                </div>

                <ul className="space-y-2 text-xs">
                  {profile.human_interview_panel.competency_ratings.map((c) => (
                    <li
                      key={c.competency}
                      className="flex items-center justify-between rounded-lg border border-amber-200/80 bg-white px-3 py-2"
                    >
                      <span className="font-medium text-amber-950">
                        {c.competency}
                      </span>
                      <span className="font-bold tabular-nums text-amber-900">
                        {c.average_score.toFixed(1)} / 5.0
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <EmptyState
                title="Not yet available"
                description="Human interview panel scorecards have not been submitted yet for this candidate."
              />
            )}
          </div>

          {profile.human_interview_panel && (
            <footer className="mt-4 flex items-center justify-between border-t border-amber-200 pt-3 text-[11px] text-amber-900/80">
              <span>Source: Locked Interview Scorecards (DEV-21)</span>
              <span>
                {new Date(
                  profile.human_interview_panel.last_submitted_at,
                ).toLocaleDateString("en-GB")}
              </span>
            </footer>
          )}
        </section>
      </div>
    </EvaluationShell>
  );
}
