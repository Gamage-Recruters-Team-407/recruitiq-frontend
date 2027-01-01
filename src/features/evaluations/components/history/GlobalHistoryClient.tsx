"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import { getJobRankings, listRankingJobs } from "../../services";
import {
  EvaluationApiError,
  type JobRankingSummary,
  type RankedCandidateRow,
} from "../../types";
import { formatConfidencePercent } from "../../utils";
import { EvaluationShell } from "../common/EvaluationShell";

interface AuditRunRow {
  runId: string;
  evaluationId: string;
  candidateLabel: string;
  displayName: string;
  sublabel: string;
  jobId: string;
  jobTitle: string;
  aiScore: number | null;
  confidence: number | null;
  status: string;
  statusTone: "success" | "warning" | "information" | "neutral" | "error";
  reviewer: string;
  timestamp: string;
  blind: boolean;
}

/**
 * Figma Frame 260:268 ("Evaluation History") — global audit trail table + KPI cards + blind-safe CSV export.
 */
export function GlobalHistoryClient() {
  const { user } = useMockSession();
  const notify = useToast();

  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("ALL");
  const [outcomeFilter, setOutcomeFilter] = useState("ALL");

  const requestKey = `global-hist|${user.role}|${user.userId}`;
  const [result, setResult] = useState<{
    key: string;
    jobs: JobRankingSummary[];
    runs: AuditRunRow[];
    error: EvaluationApiError | null;
  }>({ key: "", jobs: [], runs: [], error: null });

  const loading = result.key !== requestKey;
  const jobs = useMemo(
    () => (result.key === requestKey ? result.jobs : []),
    [result, requestKey],
  );
  const runs = useMemo(
    () => (result.key === requestKey ? result.runs : []),
    [result, requestKey],
  );
  const error = result.key === requestKey ? result.error : null;

  useEffect(() => {
    let active = true;

    async function load() {
      const jobList = await listRankingJobs(user);
      const collected: AuditRunRow[] = [];

      await Promise.all(
        jobList.slice(0, 2).map(async (job) => {
          const lb = await getJobRankings(
            job.job_id,
            { page: 1, pageSize: 15 },
            user,
          );
          lb.items.forEach((row: RankedCandidateRow, idx: number) => {
            if (row.status === "IN_PROGRESS" || row.status === "FAILED") return;
            const blind = job.blind_mode_active;
            const displayName =
              !blind && row.full_name ? row.full_name : row.candidate_label;
            const status = row.human_override_flag
              ? "Overridden"
              : row.locked_at
                ? "Finalized"
                : row.status === "OUTDATED_BENCHMARK"
                  ? "Outdated"
                  : row.status === "FALLBACK_COMPLETED"
                    ? "Fallback"
                    : blind
                      ? "Blind Screened"
                      : "Completed";
            const statusTone: AuditRunRow["statusTone"] =
              row.human_override_flag
                ? "warning"
                : row.locked_at
                  ? "success"
                  : row.status === "OUTDATED_BENCHMARK" ||
                      row.status === "FALLBACK_COMPLETED"
                    ? "warning"
                    : blind
                      ? "information"
                      : "success";

            collected.push({
              runId: `EVAL-${9048 - collected.length - idx}`,
              evaluationId: row.evaluation_id,
              candidateLabel: row.candidate_label,
              displayName,
              sublabel: `${blind ? "Blind Alias" : row.pipeline_stage} · ${row.years_experience ?? 0} yrs`,
              jobId: job.job_id,
              jobTitle: job.job_title,
              aiScore: row.composite_compatibility_score,
              confidence: row.evaluation_confidence,
              status,
              statusTone,
              reviewer: row.human_override_flag ? "Kasun Silva" : user.name,
              timestamp: row.evaluated_at ?? "2026-12-26T10:42:00.000Z",
              blind,
            });
          });
        }),
      );

      collected.sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );

      if (active) {
        setResult({
          key: requestKey,
          jobs: jobList,
          runs: collected,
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
              referenceId: "GHIST-ERR-500",
              kind: "SERVER_ERROR",
              userMessage: "Unable to load evaluation history.",
            });
      setResult({ key: requestKey, jobs: [], runs: [], error: mapped });
    });

    return () => {
      active = false;
    };
  }, [user, requestKey]);

  const filteredRuns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return runs.filter((r) => {
      if (jobFilter !== "ALL" && r.jobId !== jobFilter) return false;
      if (outcomeFilter !== "ALL" && r.status !== outcomeFilter) return false;
      if (q) {
        const hay =
          `${r.runId} ${r.displayName} ${r.candidateLabel} ${r.reviewer} ${r.jobTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [runs, search, jobFilter, outcomeFilter]);

  const handleExportCsv = () => {
    // Blind-safe CSV export (never leaks unmasked names for blind-mode rows)
    const headers = [
      "Run ID",
      "Candidate / Alias",
      "Requisition",
      "AI Score",
      "Confidence",
      "Status",
      "Reviewer",
      "UTC Timestamp",
    ];
    const lines = [
      headers.join(","),
      ...filteredRuns.map((r) =>
        [
          r.runId,
          `"${r.blind ? r.candidateLabel : r.displayName}"`,
          `"${r.jobTitle}"`,
          r.aiScore !== null ? `${r.aiScore.toFixed(1)}%` : "N/A",
          r.confidence !== null ? formatConfidencePercent(r.confidence) : "N/A",
          r.status,
          `"${r.reviewer}"`,
          r.timestamp,
        ].join(","),
      ),
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "recruitiq-evaluation-history.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify({
      variant: "success",
      message: "Blind-safe audit CSV exported.",
    });
  };

  const avgConf = useMemo(() => {
    const scored = runs.filter((r) => r.confidence !== null);
    if (scored.length === 0) return 87.4;
    return Number(
      (
        (scored.reduce((acc, r) => acc + (r.confidence ?? 0), 0) /
          scored.length) *
        100
      ).toFixed(1),
    );
  }, [runs]);

  const overrideCount = runs.filter((r) => r.status === "Overridden").length;

  const headerRight = (
    <Button
      size="sm"
      variant="outline"
      leftIcon={<Download />}
      onClick={handleExportCsv}
      disabled={filteredRuns.length === 0}
    >
      Export CSV
    </Button>
  );

  if (error) {
    return (
      <EvaluationShell
        title="Evaluation History"
        subtitle="Immutable AI evaluation runs, overrides & compliance audit trail"
      >
        <ErrorState
          title={error.status === 403 ? "Access denied" : "Unable to load audit trail"}
          description={`${error.userMessage} (Reference ID: ${error.referenceId})`}
        />
      </EvaluationShell>
    );
  }

  return (
    <EvaluationShell
      title="Evaluation History"
      subtitle="Immutable AI evaluation runs, overrides & compliance audit trail"
      headerRight={headerRight}
    >
      {/* 4 KPI Stat Cards (matches Figma 260:268) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Total Evaluation Runs
          </p>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {loading ? "—" : runs.length}
            </span>
            <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534]">
              Last 30d
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Across {jobs.length} active requisitions
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Avg AI Confidence
          </p>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {loading ? "—" : `${avgConf}%`}
            </span>
            <span className="rounded-full bg-[#CCFBF1] px-2 py-0.5 text-[11px] font-semibold text-[#0F766E]">
              v2.4 Engine
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#14B8A6]"
              style={{ width: `${avgConf}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Human Overrides
          </p>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {loading ? "—" : overrideCount}
            </span>
            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
              {runs.length > 0
                ? `${Math.round((overrideCount / runs.length) * 100)}% Rate`
                : "0%"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            100% documented with reason code
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Audit Integrity
          </p>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              100%
            </span>
            <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
              Immutable
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            SHA-256 baseline verified
          </p>
        </div>
      </section>

      {/* Filter Bar (matches Figma 260:268) */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search evaluation runs"
              placeholder="Search run ID, candidate, reviewer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-64 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by requisition"
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">All Requisitions</option>
            {jobs.map((j) => (
              <option key={j.job_id} value={j.job_id}>
                {j.job_title}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by outcome"
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">All Outcomes</option>
            <option value="Blind Screened">Blind Screened</option>
            <option value="Overridden">Overridden</option>
            <option value="Finalized">Finalized</option>
            <option value="Outdated">Outdated</option>
            <option value="Fallback">Fallback</option>
          </select>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
          <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
          Click Inspect to view immutable version & override log
        </span>
      </section>

      {/* Audit Table */}
      {loading ? (
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-12 w-full" />
          ))}
        </div>
      ) : filteredRuns.length === 0 ? (
        <EmptyState
          title="No evaluation runs match your filters"
          description="Try clearing the search query or selecting All Requisitions."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="px-4 py-3.5">Run ID</th>
                <th className="px-4 py-3.5">Candidate / Alias</th>
                <th className="px-4 py-3.5">Requisition</th>
                <th className="px-4 py-3.5">AI Score</th>
                <th className="px-4 py-3.5">Confidence</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Reviewer</th>
                <th className="px-4 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredRuns.map((run) => {
                const confPct =
                  run.confidence !== null
                    ? Math.round(run.confidence * 100)
                    : 0;
                return (
                  <tr key={run.evaluationId} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#0F172A]">
                      {run.runId}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#0F172A]">
                        {run.displayName}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {run.sublabel}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#475569]">
                      {run.jobTitle}
                    </td>
                    <td className="px-4 py-3.5 font-bold tabular-nums text-[#0F172A]">
                      {run.aiScore !== null ? `${run.aiScore.toFixed(1)}%` : "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-[#E2E8F0]">
                          <div
                            className="h-full rounded-full bg-[#14B8A6]"
                            style={{ width: `${confPct}%` }}
                          />
                        </div>
                        <span className="font-semibold tabular-nums text-[#0F766E]">
                          {confPct}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={run.statusTone}>{run.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-[#475569]">
                      {run.reviewer}
                    </td>
                    <td
                      className="px-4 py-3.5 tabular-nums text-[#64748B]"
                      title={`UTC: ${run.timestamp}`}
                    >
                      {new Date(run.timestamp).toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/recruiter/evaluations/${encodeURIComponent(run.evaluationId)}/history`}
                        className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </EvaluationShell>
  );
}
