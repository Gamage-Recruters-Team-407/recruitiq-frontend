"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  ShieldCheck,
} from "lucide-react";
import {
  Badge,
  Button,
  ErrorState,
  Skeleton,
  Textarea,
  useToast,
} from "@/components/ui";
import {
  useMockSession,
  useRoleCapabilities,
} from "../../hooks/mock-session";
import { getEvaluationById } from "../../services";
import { EvaluationApiError, type CandidateEvaluation } from "../../types";
import { formatConfidencePercent } from "../../utils";
import { AdvisoryDisclaimer } from "../common/AdvisoryDisclaimer";
import { EvaluationShell } from "../common/EvaluationShell";

const BLIND_QUEUE_IDS = [
  "eval-c1042",
  "eval-blind-strict",
  "eval-low-confidence",
  "eval-sparse-cv",
] as const;

/**
 * Figma Frame 367:216 ("Blind Screening Mode") — masked queue with identity-free review panel.
 * Respects BR-001 (advisory assessment only, no terminal hire/reject mutation) and BR-025 (NOT_EVIDENCED_IN_CV).
 */
export function BlindScreeningClient() {
  const { user } = useMockSession();
  const capabilities = useRoleCapabilities();
  const notify = useToast();

  const [queueIndex, setQueueIndex] = useState(0);
  const [techFit, setTechFit] = useState(8);
  const [expFit, setExpFit] = useState(9);
  const [justification, setJustification] = useState("");
  const [savedStatuses, setSavedStatuses] = useState<
    Record<string, "SAVED" | "HELD">
  >({});

  const activeEvalId = BLIND_QUEUE_IDS[queueIndex] ?? BLIND_QUEUE_IDS[0];
  const requestKey = `${activeEvalId}|${user.role}|${user.userId}`;
  const [result, setResult] = useState<{
    key: string;
    data: CandidateEvaluation | null;
    error: EvaluationApiError | null;
  }>({ key: "", data: null, error: null });

  const loading = result.key !== requestKey;
  const evaluation = result.key === requestKey ? result.data : null;
  const error = result.key === requestKey ? result.error : null;

  useEffect(() => {
    let active = true;
    getEvaluationById(activeEvalId, user)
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
                referenceId: "BLIND-ERR-500",
                kind: "SERVER_ERROR",
                userMessage: "Unable to load blind screening candidate.",
              });
        setResult({ key: requestKey, data: null, error: mapped });
      });
    return () => {
      active = false;
    };
  }, [activeEvalId, user, requestKey]);

  const progressPct = Math.round(
    ((queueIndex + 1) / BLIND_QUEUE_IDS.length) * 100,
  );

  const snippets = useMemo(() => {
    if (!evaluation) return [];
    const seen = new Map<string, { section: string; snippet: string }>();
    for (const dim of evaluation.dimension_scores_json) {
      for (const ref of dim.evidence_refs) {
        if (!seen.has(ref.evidence_id)) {
          seen.set(ref.evidence_id, {
            section: ref.cv_section,
            snippet: ref.verbatim_snippet,
          });
        }
      }
    }
    return Array.from(seen.values()).slice(0, 2);
  }, [evaluation]);

  const handleSave = (status: "SAVED" | "HELD") => {
    setSavedStatuses((prev) => ({ ...prev, [activeEvalId]: status }));
    notify({
      variant: "success",
      message:
        status === "SAVED"
          ? `Blind assessment recorded for ${evaluation?.candidate_label ?? "candidate"} (Tech ${techFit}/10, Exp ${expFit}/10).`
          : `${evaluation?.candidate_label ?? "Candidate"} marked for Hold Review.`,
    });
  };

  const headerRight = (
    <>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E8FF] px-3 py-1.5 text-xs font-semibold text-[#7C3AED]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
        Bias Guard Active
      </span>
      <Badge variant="neutral">
        Req v{evaluation?.requirement_version ?? 3}
      </Badge>
    </>
  );

  if (error) {
    return (
      <EvaluationShell
        title="Blind Screening Mode"
        subtitle="Identity-masked evaluation queue (FR-EVL-006)"
        headerRight={headerRight}
      >
        <ErrorState
          title={error.status === 403 ? "Access denied" : "Unable to load queue"}
          description={`${error.userMessage} (Reference ID: ${error.referenceId})`}
        />
      </EvaluationShell>
    );
  }

  return (
    <EvaluationShell
      title="Blind Screening Mode"
      subtitle="Identity fields, photos, and institutional cues remain masked until unmask stage"
      headerRight={headerRight}
    >
      {/* Queue Progress Banner (matches Figma 367:216) */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#101D36] text-[#14B8A6]">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              Blind Screening Queue
            </h2>
            <p className="text-xs text-[#64748B]">
              Identity fields, photos, pronouns, and institutional cues remain
              masked until the{" "}
              <strong className="text-[#0F172A]">
                {evaluation?.unmask_stage ?? "Shortlisted"}
              </strong>{" "}
              stage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold tabular-nums text-[#0F172A]">
              Candidate {queueIndex + 1} of {BLIND_QUEUE_IDS.length}
            </p>
            <p className="text-[11px] tabular-nums text-[#64748B]">
              {progressPct}% completed
            </p>
          </div>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      <AdvisoryDisclaimer />

      {loading || !evaluation ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-[520px] rounded-2xl lg:col-span-8" />
          <Skeleton className="h-[520px] rounded-2xl lg:col-span-4" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left 8-col Masked Candidate Card */}
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs lg:col-span-8">
            {/* Dark Navy Masked Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#101D36] px-6 py-5 text-white">
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-lg font-bold text-slate-300 ring-1 ring-white/15"
                >
                  ?
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-white">
                      {evaluation.candidate_label}
                    </h3>
                    <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-200">
                      MASKED
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {evaluation.job_title} · AI Confidence{" "}
                    {formatConfidencePercent(evaluation.evaluation_confidence)}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  AI Fit Score
                </p>
                <p className="text-3xl font-extrabold tabular-nums text-[#14B8A6]">
                  {evaluation.composite_compatibility_score.toFixed(1)}
                </p>
              </div>
            </div>

            {/* PII Redaction Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-2.5 text-xs">
              <span className="inline-flex items-center gap-2 text-[#475569]">
                <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                PII Redacted: Name, Photo, Email, Phone, Pronouns
                {evaluation.academic_masked ? ", Institution, Grad Year" : ""}
              </span>
              <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                Low Bias Risk
              </span>
            </div>

            <div className="space-y-6 p-6">
              {/* 3 Metric Boxes */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Mandatory Met
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A]">
                    {Math.round(
                      evaluation.rank_components_json.mandatory_coverage_ratio *
                        100,
                    )}
                    %
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Verified Strengths
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A]">
                    {evaluation.strengths_json.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Verification Flags
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A]">
                    {evaluation.risks_and_flags_json.verification_flags.length}
                  </p>
                </div>
              </div>

              {/* Extracted Skill Evidence 2x2 Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Extracted Skill Evidence
                  </h4>
                  <span className="text-[11px] text-[#64748B]">
                    Grounded in CV snapshot {evaluation.cv_snapshot_id}
                  </span>
                </div>

                {evaluation.proficiency_inferences_json.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {evaluation.proficiency_inferences_json
                      .slice(0, 4)
                      .map((skill) => {
                        const isNotEvidenced =
                          skill.evidence_status === "NOT_EVIDENCED_IN_CV";
                        const isEvidenced =
                          skill.evidence_status === "EVIDENCED";
                        const barWidth = isEvidenced
                          ? "90%"
                          : isNotEvidenced
                            ? "15%"
                            : "45%";
                        const barColor = isEvidenced
                          ? "bg-[#16A34A]"
                          : isNotEvidenced
                            ? "bg-slate-400"
                            : "bg-[#F59E0B]";
                        const chipClass = isEvidenced
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : isNotEvidenced
                            ? "bg-slate-100 text-slate-600"
                            : "bg-[#FEF3C7] text-[#92400E]";
                        const chipText = isEvidenced
                          ? "Strong"
                          : isNotEvidenced
                            ? "Not evidenced in CV"
                            : "Partial";

                        return (
                          <div
                            key={skill.skill_id}
                            className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#0F172A]">
                                {skill.skill_name}
                              </span>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${chipClass}`}
                              >
                                {chipText}
                              </span>
                            </div>
                            <p className="line-clamp-1 text-[11px] text-[#64748B]">
                              {skill.justification}
                            </p>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: barWidth }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
                    {evaluation.executive_summary}
                  </p>
                )}
              </div>

              {/* Supporting CV Snippets */}
              {snippets.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Supporting CV Snippets
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {snippets.map((item, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border border-[#E2E8F0] border-l-4 ${idx === 0 ? "border-l-[#14B8A6]" : "border-l-[#2563EB]"} bg-[#F8FAFC] p-3.5`}
                      >
                        <p className="text-[11px] font-semibold text-[#64748B]">
                          {item.section}
                        </p>
                        <p className="mt-1 text-xs italic leading-relaxed text-[#0F172A]">
                          “{item.snippet}”
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right 4-col Blind Evaluation Panel (matches Figma 367:216) */}
          <aside className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    Blind Evaluation
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Score objectively before unmasking
                  </p>
                </div>
                <Badge
                  variant={
                    savedStatuses[activeEvalId] === "SAVED"
                      ? "success"
                      : savedStatuses[activeEvalId] === "HELD"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {savedStatuses[activeEvalId] === "SAVED"
                    ? "Recorded"
                    : savedStatuses[activeEvalId] === "HELD"
                      ? "On Hold"
                      : "Pending"}
                </Badge>
              </div>

              {/* Technical Fit Slider */}
              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <label htmlFor="blind-tech-fit" className="text-[#0F172A]">
                    Technical Fit
                  </label>
                  <span className="tabular-nums text-[#2563EB]">
                    {techFit}/10
                  </span>
                </div>
                <input
                  id="blind-tech-fit"
                  type="range"
                  min={1}
                  max={10}
                  value={techFit}
                  onChange={(e) => setTechFit(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>

              {/* Experience Fit Slider */}
              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <label htmlFor="blind-exp-fit" className="text-[#0F172A]">
                    Experience Fit
                  </label>
                  <span className="tabular-nums text-[#2563EB]">
                    {expFit}/10
                  </span>
                </div>
                <input
                  id="blind-exp-fit"
                  type="range"
                  min={1}
                  max={10}
                  value={expFit}
                  onChange={(e) => setExpFit(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>

              <Textarea
                label="Reviewer Justification"
                placeholder="Document objective strengths or evidence gaps..."
                rows={4}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
              />

              {/* Advisory Controls (BR-001 compliant: never calls Hire/Reject) */}
              <div className="space-y-2.5 pt-1">
                <Button
                  fullWidth
                  variant="primary"
                  onClick={() => handleSave("SAVED")}
                >
                  Save Blind Assessment
                </Button>

                <div
                  className={
                    capabilities.can_override ? "grid grid-cols-2 gap-2" : ""
                  }
                >
                  <Button
                    fullWidth={!capabilities.can_override}
                    variant="outline"
                    onClick={() => handleSave("HELD")}
                  >
                    Hold Review
                  </Button>
                  {capabilities.can_override && (
                    <Link
                      href={`/recruiter/evaluations/${encodeURIComponent(evaluation.evaluation_id)}/override`}
                      className="rq-focus inline-flex items-center justify-center rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
                    >
                      Override AI
                    </Link>
                  )}
                </div>

                <Link
                  href={`/recruiter/evaluations/${encodeURIComponent(evaluation.evaluation_id)}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#101D36] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B]"
                >
                  View Full Scorecard
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </Link>

                <p className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                  <ShieldCheck aria-hidden className="h-3.5 w-3.5 shrink-0" />
                  Identity reveals automatically only after DEV-14 moves this
                  applicant to {evaluation.unmask_stage}.
                </p>
              </div>
            </div>

            {/* Queue Prev / Next Navigation */}
            <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
              <Button
                size="sm"
                variant="outline"
                disabled={queueIndex === 0}
                leftIcon={<ArrowLeft />}
                onClick={() => {
                  setQueueIndex((i) => Math.max(0, i - 1));
                  setJustification("");
                }}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={queueIndex >= BLIND_QUEUE_IDS.length - 1}
                rightIcon={<ArrowRight />}
                onClick={() => {
                  setQueueIndex((i) =>
                    Math.min(BLIND_QUEUE_IDS.length - 1, i + 1),
                  );
                  setJustification("");
                }}
              >
                Next
              </Button>
            </div>
          </aside>
        </div>
      )}
    </EvaluationShell>
  );
}
