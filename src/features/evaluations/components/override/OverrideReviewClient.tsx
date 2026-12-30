"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  ErrorState,
  Select,
  Skeleton,
  Textarea,
  useToast,
} from "@/components/ui";
import {
  useMockSession,
  useRoleCapabilities,
} from "../../hooks/mock-session";
import {
  getEvaluationById,
  getEvaluationHistory,
  getOverrideReasonCodes,
  submitEvaluationOverride,
} from "../../services";
import {
  EvaluationApiError,
  type CandidateEvaluation,
  type EvaluationHistoryResponse,
  type OverrideRating,
  type ReasonCode,
} from "../../types";
import {
  formatConfidencePercent,
  getCandidateAvatarText,
} from "../../utils";
import { CandidateLabel } from "../blind/CandidateLabel";
import { EvaluationShell } from "../common/EvaluationShell";
import { OVERRIDE_RATING_LABELS } from "./ScoreComparison";

const RATING_OPTIONS: OverrideRating[] = [
  "STRONG_FIT",
  "GOOD_FIT",
  "HOLD",
  "NOT_SUITABLE",
];

/**
 * Figma Frame 399:196 ("Override & Review") — dedicated full-page human-in-the-loop override workspace.
 */
export function OverrideReviewClient({
  evaluationId,
}: {
  evaluationId: string;
}) {
  const { user } = useMockSession();
  const notify = useToast();

  const [rating, setRating] = useState<OverrideRating>("STRONG_FIT");
  const [adjustedScore, setAdjustedScore] = useState<number>(85);
  const [reasonCode, setReasonCode] = useState<string>("");
  const [commentary, setCommentary] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = `${evaluationId}|${user.role}|${user.userId}|${reloadTick}`;
  const [result, setResult] = useState<{
    key: string;
    evaluation: CandidateEvaluation | null;
    history: EvaluationHistoryResponse | null;
    reasonCodes: ReasonCode[];
    error: EvaluationApiError | null;
  }>({
    key: "",
    evaluation: null,
    history: null,
    reasonCodes: [],
    error: null,
  });

  const loading = result.key !== requestKey;
  const evaluation = result.key === requestKey ? result.evaluation : null;
  const history = result.key === requestKey ? result.history : null;
  const reasonCodes = result.key === requestKey ? result.reasonCodes : [];
  const error = result.key === requestKey ? result.error : null;

  const capabilities = useRoleCapabilities({
    isLocked:
      evaluation?.locked_at !== null && evaluation?.locked_at !== undefined,
    serverCapabilities: evaluation?.capabilities,
  });

  useEffect(() => {
    let active = true;

    async function load() {
      const [ev, codes] = await Promise.all([
        getEvaluationById(evaluationId, user),
        getOverrideReasonCodes(user),
      ]);
      let hist: EvaluationHistoryResponse | null = null;
      try {
        hist = await getEvaluationHistory(evaluationId, user);
      } catch {
        hist = null;
      }
      if (!active) return;
      setResult({
        key: requestKey,
        evaluation: ev,
        history: hist,
        reasonCodes: codes,
        error: null,
      });
      setAdjustedScore(Math.round(ev.composite_compatibility_score));
      if (ev.latest_override) {
        setRating(ev.latest_override.override_rating);
      }
    }

    load().catch((err: unknown) => {
      if (!active) return;
      const mapped =
        err instanceof EvaluationApiError
          ? err
          : new EvaluationApiError({
              status: 500,
              code: "UNKNOWN",
              message: String(err),
              referenceId: "OVR-ERR-500",
              kind: "SERVER_ERROR",
              userMessage: "Unable to load override workspace.",
            });
      setResult({
        key: requestKey,
        evaluation: null,
        history: null,
        reasonCodes: [],
        error: mapped,
      });
    });

    return () => {
      active = false;
    };
  }, [evaluationId, user, requestKey]);

  const handleSubmit = async () => {
    if (!reasonCode) {
      setFormError("Please select a standardized reason code.");
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await submitEvaluationOverride(
        evaluationId,
        {
          override_rating: rating,
          reason_code: reasonCode,
          commentary: commentary.trim() || undefined,
        },
        user,
      );
      notify({
        variant: "success",
        message: "Override decision recorded. Original AI baseline preserved.",
      });
      setCommentary("");
      setReasonCode("");
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      const msg =
        err instanceof EvaluationApiError
          ? err.userMessage
          : "Unable to submit override.";
      setFormError(msg);
      notify({ variant: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const headerRight = (
    <>
      <Link
        href={`/recruiter/evaluations/${encodeURIComponent(evaluationId)}`}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
      >
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        Scorecard
      </Link>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3 py-1.5 text-xs font-semibold text-[#0F766E]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
        Audit Ready
      </span>
    </>
  );

  if (loading) {
    return (
      <EvaluationShell
        title="Override & Review"
        subtitle="Human-in-the-loop calibration & audit logging (FR-EVL-007)"
        headerRight={headerRight}
      >
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-2xl lg:col-span-5" />
          <Skeleton className="h-96 rounded-2xl lg:col-span-7" />
        </div>
      </EvaluationShell>
    );
  }

  if (error || !evaluation) {
    return (
      <EvaluationShell
        title="Override & Review"
        subtitle="Human-in-the-loop calibration & audit logging"
        headerRight={headerRight}
      >
        <ErrorState
          title={
            error?.status === 403 ? "Access denied" : "Evaluation not found"
          }
          description={
            error
              ? `${error.userMessage} (Reference ID: ${error.referenceId})`
              : "Could not load evaluation."
          }
        />
      </EvaluationShell>
    );
  }

  const isLocked = evaluation.locked_at !== null;
  const baselineRounded = Math.round(evaluation.composite_compatibility_score);
  const delta = adjustedScore - baselineRounded;
  const reasonOptions = [
    { value: "", label: "Select a standardized reason code…" },
    ...reasonCodes.map((rc) => ({ value: rc.code, label: rc.label })),
  ];

  return (
    <EvaluationShell
      title="Override & Review"
      subtitle="Confirm or adjust the advisory AI fit rating with mandatory rationale"
      headerRight={headerRight}
    >
      {/* Top Candidate Summary Bar (matches Figma 399:196) */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#101D36] text-xs font-bold text-white">
            {getCandidateAvatarText(
              evaluation.candidate_label,
              evaluation.full_name,
              evaluation.blind_mode_applied,
            )}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CandidateLabel
                candidateLabel={evaluation.candidate_label}
                fullName={evaluation.full_name}
                blindModeActive={evaluation.blind_mode_applied}
              />
              <Badge variant="neutral">
                Req v{evaluation.requirement_version}
              </Badge>
            </div>
            <p className="text-xs text-[#64748B]">
              {evaluation.job_title} · AI Score{" "}
              {evaluation.composite_compatibility_score.toFixed(1)}/100 ·
              Confidence {formatConfidencePercent(evaluation.evaluation_confidence)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-right">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
              AI Baseline
            </p>
            <p className="text-sm font-bold text-[#16A34A]">
              {evaluation.match_tier.replace("_", " ")}
            </p>
          </div>
          <div className="h-8 w-px bg-[#E2E8F0]" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
              Human Decision
            </p>
            <p className="text-sm font-bold text-[#2563EB]">
              {OVERRIDE_RATING_LABELS[rating]}
            </p>
          </div>
        </div>
      </section>

      {isLocked && (
        <Alert variant="information">
          <div className="flex items-center gap-2">
            <Lock aria-hidden className="h-4 w-4 shrink-0" />
            <span>
              This evaluation is permanently locked after the final hiring
              decision (§12.7). No further overrides can be submitted.
            </span>
          </div>
        </Alert>
      )}

      {!capabilities.can_override && !isLocked && (
        <Alert variant="warning">
          Your active role (<strong>{user.role.replace("_", " ")}</strong>) has
          read-only access and cannot submit overrides per SRS §12.6.
        </Alert>
      )}

      {/* Main 2-Column Workspace (matches Figma 399:196) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left 5-col: Dark Navy Immutable AI Output + Mini Audit Log */}
        <div className="space-y-5 lg:col-span-5">
          {/* Dark Navy Original AI Output Card */}
          <div className="rounded-2xl bg-[#101D36] p-5 text-white shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold">
                <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
                Original AI Output
              </span>
              <span className="rounded-md bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                IMMUTABLE
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Score
                </p>
                <p className="mt-1 text-xl font-bold tabular-nums text-white">
                  {evaluation.composite_compatibility_score.toFixed(1)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Confidence
                </p>
                <p className="mt-1 text-xl font-bold tabular-nums text-[#14B8A6]">
                  {formatConfidencePercent(evaluation.evaluation_confidence)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Output
                </p>
                <p className="mt-1 text-xs font-bold text-white">
                  {evaluation.match_tier.replace("_", " ")}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              {evaluation.executive_summary ??
                "Fallback deterministic semantic match baseline retained."}
            </p>
          </div>

          {/* Evaluation History Mini Audit Log Card */}
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                Evaluation History
              </h3>
              <Link
                href={`/recruiter/evaluations/${encodeURIComponent(evaluation.evaluation_id)}/history`}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Full Audit Log →
              </Link>
            </div>

            <ol className="space-y-3 border-l-2 border-[#E2E8F0] pl-4 text-xs">
              <li className="relative">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#14B8A6]" />
                <p className="font-semibold text-[#0F172A]">
                  AI Evaluation v{evaluation.evaluation_version} Generated
                </p>
                <p className="text-[#64748B]">
                  {new Date(evaluation.created_at).toLocaleString("en-GB")} ·
                  Score {evaluation.composite_compatibility_score.toFixed(1)}
                </p>
              </li>

              {history && history.overrides.length > 0 ? (
                history.overrides.slice(0, 2).map((ovr) => (
                  <li key={ovr.override_id} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                    <p className="font-semibold text-[#0F172A]">
                      Override: {OVERRIDE_RATING_LABELS[ovr.override_rating]} by{" "}
                      {ovr.overridden_by_name}
                    </p>
                    <p className="text-[#64748B]">
                      {ovr.reason_label} · {ovr.audit_log_id}
                    </p>
                  </li>
                ))
              ) : (
                <li className="relative">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <p className="font-medium text-[#64748B]">
                    Awaiting Human Override
                  </p>
                  <p className="text-[#94A3B8]">
                    Original AI baseline retained
                  </p>
                </li>
              )}
            </ol>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                <p className="text-[10px] font-bold uppercase text-[#64748B]">
                  Overrides
                </p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-[#0F172A]">
                  {history?.overrides.length ?? (evaluation.human_override_flag ? 1 : 0)}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                <p className="text-[10px] font-bold uppercase text-[#64748B]">
                  Integrity
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#16A34A]">
                  Verified
                </p>
              </div>
            </div>

            <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11px] text-[#64748B]">
              <strong className="text-[#0F172A]">Compliance:</strong> Original
              AI output is never overwritten; overrides append a signed audit
              entry (BR-016).
            </p>
          </div>
        </div>

        {/* Right 7-col: Override Decision Form (matches Figma 399:196) */}
        <div className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Override Decision
              </h2>
              <p className="text-xs text-[#64748B]">
                Confirm or adjust fit rating with mandatory reason code and
                justification
              </p>
            </div>
            <Badge
              variant={
                delta === 0 ? "neutral" : delta > 0 ? "success" : "warning"
              }
            >
              Delta: {delta > 0 ? `+${delta}` : delta}
            </Badge>
          </div>

          {formError && <Alert variant="error">{formError}</Alert>}

          {/* 4 Decision Pills */}
          <fieldset className="space-y-2">
            <legend className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              New Fit Rating *
            </legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {RATING_OPTIONS.map((opt) => {
                const selected = rating === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isLocked || !capabilities.can_override}
                    onClick={() => setRating(opt)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                      selected
                        ? "border-[#16A34A] bg-[#F0FDF4] text-[#166534] ring-2 ring-[#16A34A]/20"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    {OVERRIDE_RATING_LABELS[opt]}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Adjusted Score + Reason Code */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <label
                htmlFor="adjusted-score-input"
                className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B]"
              >
                Reference Adjusted Score
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="adjusted-score-input"
                  type="number"
                  min={0}
                  max={100}
                  disabled={isLocked || !capabilities.can_override}
                  value={adjustedScore}
                  onChange={(e) =>
                    setAdjustedScore(
                      Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    )
                  }
                  className="w-20 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm font-bold tabular-nums text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
                <span className="text-xs font-semibold text-[#64748B]">
                  / 100
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <Select
                label="Reason Code *"
                disabled={isLocked || !capabilities.can_override}
                value={reasonCode}
                options={reasonOptions}
                onChange={(e) => {
                  setReasonCode(e.target.value);
                  setFormError(null);
                }}
              />
            </div>
          </div>

          {/* Justification */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Justification Commentary
              </span>
              <span className="text-[11px] font-medium text-[#64748B]">
                Immutable
              </span>
            </div>
            <Textarea
              placeholder="Explain why you are confirming or overriding the AI recommendation..."
              rows={4}
              maxLength={1000}
              disabled={isLocked || !capabilities.can_override}
              value={commentary}
              onChange={(e) => setCommentary(e.target.value)}
            />
          </div>

          {/* Metadata Box (matches Figma 399:196) */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
            <p className="text-[#64748B]">
              <strong className="text-[#0F172A]">Actor:</strong> {user.name} (
              {user.role.replace("_", " ")})
            </p>
            <p className="text-[#64748B]">
              <strong className="text-[#0F172A]">Timezone:</strong> IST
              (UTC+5:30)
            </p>
            <p className="text-[#64748B]">
              <strong className="text-[#0F172A]">Baseline:</strong>{" "}
              {evaluation.composite_compatibility_score.toFixed(1)} retained
            </p>
            <p className="text-[#64748B]">
              <strong className="text-[#0F172A]">Log Mode:</strong> Append-only
            </p>
          </div>

          {/* Submit + Reset */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="primary"
              className="flex-1"
              loading={submitting}
              disabled={isLocked || !capabilities.can_override || !reasonCode}
              leftIcon={<ShieldCheck />}
              onClick={handleSubmit}
            >
              Submit Override Decision
            </Button>
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => {
                setRating("STRONG_FIT");
                setAdjustedScore(baselineRounded);
                setReasonCode("");
                setCommentary("");
                setFormError(null);
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>
    </EvaluationShell>
  );
}
