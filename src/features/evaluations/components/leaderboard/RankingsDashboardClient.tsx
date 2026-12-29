"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  EyeOff,
  PenLine,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Badge,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import {
  useMockSession,
  useRoleCapabilities,
} from "../../hooks/mock-session";
import {
  getEvaluationById,
  getJobRankings,
  listRankingJobs,
} from "../../services";
import {
  EvaluationApiError,
  type CandidateEvaluation,
  type JobRankingSummary,
  type RankedCandidateRow,
} from "../../types";
import {
  formatConfidencePercent,
  getCandidateAvatarText,
} from "../../utils";
import { AdvisoryDisclaimer } from "../common/AdvisoryDisclaimer";
import { EvaluationShell } from "../common/EvaluationShell";
import { ScoreRing } from "../common/ScoreRing";
import { OutdatedBadge } from "./OutdatedBadge";
import { TierBadge } from "./TierBadge";

type RecentFilter = "ALL" | "STRONG_FIT" | "NEEDS_REVIEW";

const AVATAR_TONES = [
  "bg-[#4F46E5]",
  "bg-[#2563EB]",
  "bg-[#0EA5E9]",
  "bg-[#14B8A6]",
  "bg-[#8B5CF6]",
];

/**
 * Figma Frame 175:2 ("AI-Candidate Evaluation-Dashboard") + 319:30 ("HR Manager / Recruiter Dashboard").
 */
export function RankingsDashboardClient() {
  const { user } = useMockSession();
  const capabilities = useRoleCapabilities();
  const [selectedJobId, setSelectedJobId] = useState<string>("job-bi-analyst");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<RecentFilter>("ALL");

  const requestKey = `${user.role}|${user.userId}|${selectedJobId}`;
  const [result, setResult] = useState<{
    key: string;
    jobs: JobRankingSummary[];
    rows: RankedCandidateRow[];
    details: Record<string, CandidateEvaluation>;
    error: EvaluationApiError | null;
  }>({ key: "", jobs: [], rows: [], details: {}, error: null });

  const loading = result.key !== requestKey;
  const jobs = useMemo(
    () => (result.key === requestKey ? result.jobs : []),
    [result, requestKey],
  );
  const rows = useMemo(
    () => (result.key === requestKey ? result.rows : []),
    [result, requestKey],
  );
  const details = useMemo(
    () => (result.key === requestKey ? result.details : {}),
    [result, requestKey],
  );
  const error = result.key === requestKey ? result.error : null;

  useEffect(() => {
    let active = true;

    async function load() {
      const jobList = await listRankingJobs(user);
      const activeJob =
        jobList.find((j) => j.job_id === selectedJobId) ?? jobList[0];
      if (!activeJob) {
        if (active) {
          setResult({
            key: requestKey,
            jobs: [],
            rows: [],
            details: {},
            error: null,
          });
        }
        return;
      }

      const leaderboard = await getJobRankings(
        activeJob.job_id,
        { page: 1, pageSize: 10 },
        user,
      );

      // Load detail previews for top rows so strengths/summary/sub-scores show cleanly
      const detailEntries: Record<string, CandidateEvaluation> = {};
      await Promise.all(
        leaderboard.items.slice(0, 6).map(async (row) => {
          try {
            const detail = await getEvaluationById(row.evaluation_id, user);
            detailEntries[row.evaluation_id] = detail;
          } catch {
            // Pending / failed / unassigned rows are skipped gracefully
          }
        }),
      );

      if (active) {
        setResult({
          key: requestKey,
          jobs: jobList,
          rows: leaderboard.items,
          details: detailEntries,
          error: null,
        });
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
              referenceId: "DASH-ERR-500",
              kind: "SERVER_ERROR",
              userMessage: "Unable to load AI Candidate Evaluation dashboard.",
            });
      setResult({
        key: requestKey,
        jobs: [],
        rows: [],
        details: {},
        error: mapped,
      });
    });

    return () => {
      active = false;
    };
  }, [user, selectedJobId, requestKey]);

  const activeJob = useMemo(
    () => jobs.find((j) => j.job_id === selectedJobId) ?? jobs[0] ?? null,
    [jobs, selectedJobId],
  );

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (row.status === "IN_PROGRESS" || row.status === "FAILED") return false;
      if (tab === "STRONG_FIT" && row.match_tier !== "STRONG_FIT") return false;
      if (
        tab === "NEEDS_REVIEW" &&
        !row.low_confidence_alert_flag &&
        row.status !== "OUTDATED_BENCHMARK" &&
        row.status !== "FALLBACK_COMPLETED"
      ) {
        return false;
      }
      if (q) {
        const hay = `${row.candidate_label} ${row.full_name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, tab, search]);

  const stats = useMemo(() => {
    const totalEvaluated = jobs.reduce((sum, j) => sum + j.evaluated_count, 0);
    const newToday = jobs.reduce((sum, j) => sum + j.new_evaluations_today, 0);
    const lowConf = jobs.reduce((sum, j) => sum + j.low_confidence_count, 0);
    const outdated = jobs.reduce(
      (sum, j) => sum + j.outdated_benchmark_count,
      0,
    );
    const scoredRows = rows.filter((r) => r.evaluation_confidence !== null);
    const avgConfidence =
      scoredRows.length > 0
        ? Math.round(
            (scoredRows.reduce(
              (acc, r) => acc + (r.evaluation_confidence ?? 0),
              0,
            ) /
              scoredRows.length) *
              100,
          )
        : 87;
    const overriddenCount = rows.filter((r) => r.human_override_flag).length;
    const strongCount = rows.filter(
      (r) => r.match_tier === "STRONG_FIT",
    ).length;

    return {
      totalEvaluated,
      newToday,
      lowConf,
      outdated,
      avgConfidence,
      overriddenCount,
      strongCount,
    };
  }, [jobs, rows]);

  const tierDistribution = useMemo(() => {
    const scored = rows.filter((r) => r.match_tier !== null);
    const total = Math.max(scored.length, 1);
    const count = (t: RankedCandidateRow["match_tier"]) =>
      scored.filter((r) => r.match_tier === t).length;
    return [
      {
        label: "Strong Fit (80–100%)",
        count: count("STRONG_FIT"),
        pct: Math.round((count("STRONG_FIT") / total) * 100),
        bar: "bg-[#16A34A]",
        text: "text-[#16A34A]",
      },
      {
        label: "Good Fit (65–79%)",
        count: count("GOOD_FIT"),
        pct: Math.round((count("GOOD_FIT") / total) * 100),
        bar: "bg-[#14B8A6]",
        text: "text-[#0F766E]",
      },
      {
        label: "Partial Fit (45–64%)",
        count: count("PARTIAL_FIT"),
        pct: Math.round((count("PARTIAL_FIT") / total) * 100),
        bar: "bg-[#F59E0B]",
        text: "text-[#B45309]",
      },
      {
        label: "Low Fit (<45%)",
        count: count("LOW_FIT"),
        pct: Math.round((count("LOW_FIT") / total) * 100),
        bar: "bg-[#DC2626]",
        text: "text-[#DC2626]",
      },
    ];
  }, [rows]);

  const headerRight = (
    <>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          aria-label="Search candidates"
          placeholder="Search candidates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 w-48 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none sm:w-56"
        />
      </div>

      {jobs.length > 0 && (
        <select
          aria-label="Select active requisition"
          value={activeJob?.job_id ?? selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
          className="h-9 max-w-[230px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
        >
          {jobs.map((job) => (
            <option key={job.job_id} value={job.job_id}>
              {job.job_title} (v{job.requirement_version})
            </option>
          ))}
        </select>
      )}

      {capabilities.can_rescore && (
        <Link
          href="/recruiter/evaluations/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
        >
          <Plus aria-hidden className="h-3.5 w-3.5" />
          New Evaluation
        </Link>
      )}

      <span
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-600"
      >
        <Bell className="h-4 w-4" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#DC2626]" />
      </span>
    </>
  );

  if (error) {
    return (
      <EvaluationShell
        title="AI Candidate Evaluation"
        subtitle="Explainable multi-criteria scoring & skill-gap overview"
      >
        <ErrorState
          title={
            error.status === 403
              ? "Access denied"
              : "Unable to load AI Candidate Evaluation"
          }
          description={`${error.userMessage} (Reference ID: ${error.referenceId})`}
        />
      </EvaluationShell>
    );
  }

  return (
    <EvaluationShell
      title="AI Candidate Evaluation"
      subtitle="Explainable multi-criteria scoring & skill-gap overview"
      headerRight={headerRight}
    >
      {/* Hero Pipeline Banner (matches Figma 175:2 gradient card) */}
      <section className="rounded-2xl bg-gradient-to-r from-[#101D36] via-[#182B4D] to-[#2563EB] p-6 text-white shadow-md">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6]/15 px-3 py-1 text-xs font-semibold text-[#5EEAD4] ring-1 ring-[#14B8A6]/30">
              <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
              Active Requisition ·{" "}
              {activeJob
                ? `${activeJob.job_id.toUpperCase()} · Req v${activeJob.requirement_version}`
                : "Loading…"}
            </span>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              {activeJob
                ? `${activeJob.job_title} Pipeline`
                : "Candidate Evaluation Pipeline"}
            </h2>
            <p className="text-xs text-slate-300 sm:text-sm">
              {activeJob ? (
                <>
                  {activeJob.evaluated_count.toLocaleString()} candidates
                  evaluated · {activeJob.low_confidence_count} low-confidence
                  reviews · Average AI Confidence {stats.avgConfidence}%
                </>
              ) : (
                "Loading pipeline metrics…"
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/recruiter/evaluations/blind-screening"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white/25"
            >
              <EyeOff aria-hidden className="h-3.5 w-3.5" />
              Start Blind Screening
            </Link>
            <Link
              href={`/recruiter/jobs/${encodeURIComponent(activeJob?.job_id ?? "job-bi-analyst")}/rankings`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14B8A6] px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#0D9488] hover:text-white"
            >
              Open Full Leaderboard
              <ArrowRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <AdvisoryDisclaimer />

      {/* 4 KPI Metric Cards (matches Figma 175:2) */}
      <section
        aria-label="Evaluation KPI summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {/* Total Evaluated */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Total Evaluated
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {loading ? "—" : stats.totalEvaluated.toLocaleString()}
            </span>
            <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534]">
              +{stats.newToday} today
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Across {jobs.length} active job requisitions
          </p>
        </div>

        {/* AI Confidence */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              AI Confidence
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#14B8A6]">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {loading ? "—" : `${stats.avgConfidence}%`}
            </span>
            <span className="rounded-full bg-[#CCFBF1] px-2 py-0.5 text-[11px] font-semibold text-[#0F766E]">
              High Reliability
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#14B8A6]"
              style={{ width: `${stats.avgConfidence}%` }}
            />
          </div>
        </div>

        {/* Human Overrides */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Human Overrides
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
              <PenLine className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {loading ? "—" : Math.max(stats.overriddenCount, 1)}
            </span>
            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
              Audit-logged
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            AI baseline preserved · append-only
          </p>
        </div>

        {/* Strong Fit / Ready */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Strong Fit Cohort
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#16A34A]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {loading ? "—" : stats.strongCount}
            </span>
            <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
              {stats.outdated > 0
                ? `${stats.outdated} outdated`
                : "Up to date"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Ready for hiring manager review
          </p>
        </div>
      </section>

      {/* Main 2-Column Content (matches Figma 175:2) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Recent Evaluations Cards */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Recent Evaluations
              </h2>
              <p className="text-xs text-[#64748B]">
                Sorted by AI Composite Compatibility Score
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter recent evaluations"
              className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-white p-1 text-xs font-semibold"
            >
              {(
                [
                  { id: "ALL", label: `All (${rows.length})` },
                  { id: "STRONG_FIT", label: "Strong Fit" },
                  { id: "NEEDS_REVIEW", label: "Needs Review" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={`rounded-full px-3.5 py-1 transition-colors ${
                    tab === item.id
                      ? "bg-[#2563EB] text-white"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-44 w-full rounded-2xl" />
              ))}
            </div>
          ) : visibleRows.length === 0 ? (
            <EmptyState
              title="No matching candidate evaluations"
              description="Try switching filter tabs or clearing your candidate search."
            />
          ) : (
            <div className="space-y-4">
              {visibleRows.slice(0, 5).map((row, idx) => {
                const detail = details[row.evaluation_id];
                const blind = activeJob?.blind_mode_active ?? true;
                const displayName =
                  !blind && row.full_name ? row.full_name : row.candidate_label;
                const overall = row.composite_compatibility_score ?? 0;
                const skillsScore =
                  detail?.dimension_scores_json[0]?.score ??
                  Math.min(100, overall + 3);
                const expScore =
                  detail?.dimension_scores_json[1]?.score ??
                  Math.min(100, overall + 1);
                const eduScore =
                  detail?.dimension_scores_json[4]?.score ??
                  Math.max(50, overall - 6);
                const confPct =
                  row.evaluation_confidence !== null
                    ? Math.round(row.evaluation_confidence * 100)
                    : 0;

                return (
                  <article
                    key={row.evaluation_id}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      {/* Candidate Identity */}
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${AVATAR_TONES[idx % AVATAR_TONES.length]}`}
                        >
                          {getCandidateAvatarText(
                            row.candidate_label,
                            row.full_name,
                            blind,
                          )}
                        </span>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-[#0F172A]">
                              {displayName}
                            </h3>
                            {row.status === "OUTDATED_BENCHMARK" && (
                              <OutdatedBadge />
                            )}
                          </div>
                          <p className="text-xs text-[#64748B]">
                            Rank #{row.rank_position} ·{" "}
                            {row.years_experience !== null
                              ? `${row.years_experience} yrs`
                              : "Exp N/A"}{" "}
                            · {row.pipeline_stage}
                          </p>
                          <TierBadge
                            tier={row.match_tier}
                            capped={row.penalty_cap_applied}
                          />
                        </div>
                      </div>

                      {/* 4 Circular Score Rings (exact Figma 175:2 visual) */}
                      <div className="flex items-center gap-3.5">
                        <ScoreRing
                          value={overall}
                          label="Overall"
                          tone={overall >= 80 ? "emerald" : "amber"}
                        />
                        <ScoreRing value={skillsScore} label="Skills" tone="teal" />
                        <ScoreRing value={expScore} label="Exp." tone="emerald" />
                        <ScoreRing value={eduScore} label="Edu." tone="blue" />
                      </div>

                      {/* Confidence Bar + CTA */}
                      <div className="flex min-w-[140px] flex-col gap-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#64748B]">Confidence</span>
                          <span
                            className={`font-bold tabular-nums ${
                              row.low_confidence_alert_flag
                                ? "text-[#B45309]"
                                : "text-[#0F766E]"
                            }`}
                          >
                            {row.evaluation_confidence !== null
                              ? formatConfidencePercent(
                                  row.evaluation_confidence,
                                )
                              : "N/A"}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              row.low_confidence_alert_flag
                                ? "bg-[#F59E0B]"
                                : "bg-[#14B8A6]"
                            }`}
                            style={{ width: `${confPct}%` }}
                          />
                        </div>
                        <Link
                          href={`/recruiter/evaluations/${encodeURIComponent(row.evaluation_id)}`}
                          className="mt-1 inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                        >
                          View Scorecard
                        </Link>
                      </div>
                    </div>

                    {/* Executive Summary Preview */}
                    <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                      {detail?.executive_summary ??
                        (row.status === "FALLBACK_COMPLETED"
                          ? "AI narrative unavailable after retry — semantic match score and CV preview preserved for manual review."
                          : "Evidence-backed multi-criteria scorecard ready for review.")}
                    </p>

                    {/* Strengths & Gaps Footer Chips */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold uppercase tracking-wide text-[#16A34A]">
                          Strengths:
                        </span>
                        {(detail?.proficiency_inferences_json
                          .filter((p) => p.evidence_status === "EVIDENCED")
                          .slice(0, 3) ?? []
                        ).length > 0 ? (
                          detail!.proficiency_inferences_json
                            .filter((p) => p.evidence_status === "EVIDENCED")
                            .slice(0, 3)
                            .map((s) => (
                              <span
                                key={s.skill_id}
                                className="rounded-md bg-[#DCFCE7] px-2 py-0.5 font-medium text-[#166534]"
                              >
                                {s.skill_name}
                              </span>
                            ))
                        ) : (
                          <span className="rounded-md bg-[#DCFCE7] px-2 py-0.5 font-medium text-[#166534]">
                            {row.mandatory_met_count}/{row.mandatory_total_count}{" "}
                            Mandatory Met
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold uppercase tracking-wide text-[#64748B]">
                          Gaps:
                        </span>
                        {row.critical_gaps_count === 0 ? (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                            0 Critical
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-medium text-[#92400E]">
                            {row.critical_gaps_count} Critical Gap
                            {row.critical_gaps_count > 1 ? "s" : ""}
                          </span>
                        )}
                        {row.low_confidence_alert_flag && (
                          <span className="rounded-md bg-[#FEE2E2] px-2 py-0.5 font-medium text-[#991B1B]">
                            Deep-Review Flag
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Active Requisitions Quick Selector Table (from Figma 319:30) */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">
                All Active Requisitions
              </h3>
              <Badge variant="neutral">{jobs.length} requisitions</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2 font-semibold">Requisition</th>
                    <th className="py-2 font-semibold">Applicants</th>
                    <th className="py-2 font-semibold">Mode</th>
                    <th className="py-2 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {jobs.map((job) => (
                    <tr key={job.job_id} className="hover:bg-slate-50/70">
                      <td className="py-2.5">
                        <p className="font-semibold text-[#0F172A]">
                          {job.job_title}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {job.department} · Req v{job.requirement_version} ·{" "}
                          {job.scoring_weights.skills}/
                          {job.scoring_weights.experience}/
                          {job.scoring_weights.domain}/
                          {job.scoring_weights.education}
                        </p>
                      </td>
                      <td className="py-2.5 tabular-nums text-[#0F172A]">
                        {job.evaluated_count.toLocaleString()} /{" "}
                        {job.applicant_count.toLocaleString()}
                      </td>
                      <td className="py-2.5">
                        {job.blind_mode_active ? (
                          <Badge variant="information">Blind ON</Badge>
                        ) : (
                          <Badge variant="neutral">Standard</Badge>
                        )}
                      </td>
                      <td className="py-2.5 text-right">
                        <Link
                          href={`/recruiter/jobs/${encodeURIComponent(job.job_id)}/rankings`}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          View Rank →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Pipeline Insights Sidebar (matches Figma 175:2) */}
        <div className="space-y-4 lg:col-span-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Pipeline Insights
            </h2>
            <p className="text-xs text-[#64748B]">
              AI distribution & recent updates
            </p>
          </div>

          {/* Match Score Distribution */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Match Score Distribution
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Active applicants for {activeJob?.job_title ?? "requisition"}
            </p>
            <div className="mt-4 space-y-3.5">
              {tierDistribution.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">
                      {item.label}
                    </span>
                    <span className={`font-bold tabular-nums ${item.text}`}>
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.bar}`}
                      style={{ width: `${Math.max(4, item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Unevidenced / Gap Skills */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Top Skill Gaps Detected
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Frequently unevidenced or below target proficiency
            </p>
            <ul className="mt-3.5 space-y-2.5">
              {[
                {
                  skill: "Azure Data Factory",
                  stat: "Not evidenced · 58%",
                  tone: "bg-[#FEF3C7] text-[#92400E]",
                },
                {
                  skill: "Python Forecasting",
                  stat: "Weak depth · 44%",
                  tone: "bg-[#FEF3C7] text-[#92400E]",
                },
                {
                  skill: "Tableau (Context)",
                  stat: "Keyword only · 32%",
                  tone: "bg-[#FEE2E2] text-[#991B1B]",
                },
              ].map((gap) => (
                <li
                  key={gap.skill}
                  className="flex items-center justify-between rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-[#0F172A]">
                    {gap.skill}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${gap.tone}`}
                  >
                    {gap.stat}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recent Activity Feed */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Recent Activity
            </h3>
            <ul className="mt-3.5 space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#14B8A6]" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    AI evaluated 18 new CVs
                  </p>
                  <p className="text-[#64748B]">
                    Senior BI & Data Analyst · 24 mins ago
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    Candidate #C-1042 ranked #1 (84.6%)
                  </p>
                  <p className="text-[#64748B]">
                    High Confidence 91% · 2 hours ago
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    Override logged on #A-8492
                  </p>
                  <p className="text-[#64748B]">
                    Reason: Portfolio stronger than CV
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </EvaluationShell>
  );
}
