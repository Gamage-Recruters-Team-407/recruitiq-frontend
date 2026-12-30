"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EyeOff, RefreshCw } from "lucide-react";
import {
  Button,
  ConfirmDialog,
  ErrorState,
  Pagination,
  Select,
  useToast,
} from "@/components/ui";
import {
  useMockSession,
  useRoleCapabilities,
} from "../../hooks/mock-session";
import { getJobRankings, triggerJobRescore } from "../../services";
import {
  EvaluationApiError,
  type RankedLeaderboardResponse,
  type ResolvedRankingFilters,
} from "../../types";
import {
  parseRankingSearchParams,
  serializeRankingFilters,
} from "../../utils";
import { AdvisoryDisclaimer } from "../common/AdvisoryDisclaimer";
import { EvaluationShell } from "../common/EvaluationShell";
import { FilterBar } from "./FilterBar";
import { LeaderboardTable } from "./LeaderboardTable";
import { OutdatedBadge } from "./OutdatedBadge";

const PAGE_SIZE_OPTIONS = [
  { value: 10, label: "10 / page" },
  { value: 25, label: "25 / page" },
  { value: 50, label: "50 / page" },
  { value: 100, label: "100 / page" },
] as const;

/**
 * Figma Frame 430:466 ("04 — AI Candidate-Job Matching & Ranking Leaderboard") wrapped in EvaluationShell.
 */
export function LeaderboardClient({ jobId }: { jobId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const notify = useToast();

  const { user } = useMockSession();
  const capabilities = useRoleCapabilities();

  const filters = useMemo(
    () => parseRankingSearchParams(searchParams),
    [searchParams],
  );

  const [rescoreOpen, setRescoreOpen] = useState(false);
  const [rescoring, setRescoring] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = `${jobId}|${serializeRankingFilters(filters)}|${user.role}|${user.userId}|${reloadTick}`;
  const [result, setResult] = useState<{
    key: string;
    data: RankedLeaderboardResponse | null;
    error: EvaluationApiError | null;
  }>({ key: "", data: null, error: null });

  const loading = result.key !== requestKey;
  const data = result.data;
  const error = result.key === requestKey ? result.error : null;

  const updateUrlFilters = useCallback(
    (patch: Partial<ResolvedRankingFilters>) => {
      const next: ResolvedRankingFilters = {
        ...filters,
        ...patch,
      };
      const qs = serializeRankingFilters(next);
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router],
  );

  const resetFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  useEffect(() => {
    let active = true;

    getJobRankings(jobId, filters, user)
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
                referenceId: "UI-ERR-500",
                kind: "SERVER_ERROR",
                userMessage:
                  "Unable to load ranked candidates. Please try again.",
              });
        setResult({ key: requestKey, data: null, error: mapped });
      });

    return () => {
      active = false;
    };
  }, [jobId, filters, user, requestKey]);

  const handleConfirmRescore = async () => {
    setRescoring(true);
    try {
      const res = await triggerJobRescore(jobId, user);
      notify({
        variant: "success",
        message: `Queued ${res.queued_count} applicant(s) for re-scoring against Requirement v${res.requirement_version}. Previous evaluations are preserved in history.`,
      });
      setRescoreOpen(false);
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      const msg =
        err instanceof EvaluationApiError
          ? err.userMessage
          : "Failed to trigger re-score.";
      notify({ variant: "error", message: msg });
    } finally {
      setRescoring(false);
    }
  };

  const subtitle = data
    ? `${data.job_title} (Req v${data.requirement_version}) · Weights: Skills ${data.scoring_weights.skills}% · Exp ${data.scoring_weights.experience}% · Domain ${data.scoring_weights.domain}% · Edu ${data.scoring_weights.education}%`
    : "Loading requisition policy & scoring weights…";

  const headerRight = data ? (
    <>
      {data.blind_mode_active && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8]">
          <EyeOff aria-hidden className="h-3.5 w-3.5" />
          Blind Screening: ON
        </span>
      )}
      {data.outdated_benchmark_count > 0 && (
        <OutdatedBadge count={data.outdated_benchmark_count} />
      )}
      {capabilities.can_rescore && (
        <Button
          size="sm"
          variant="outline"
          leftIcon={<RefreshCw />}
          onClick={() => setRescoreOpen(true)}
        >
          Re-Score Active
        </Button>
      )}
      <Link
        href="/recruiter/evaluations/blind-screening"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#14B8A6] px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#0D9488] hover:text-white"
      >
        Blind Queue →
      </Link>
    </>
  ) : null;

  if (error) {
    return (
      <EvaluationShell
        title="AI Candidate Matching & Ranked Leaderboard"
        subtitle="Explainable candidate ranking"
      >
        <ErrorState
          title={
            error.status === 403
              ? "Access denied"
              : error.status === 404
                ? "Job requisition not found"
                : "Unable to load rankings"
          }
          description={`${error.userMessage} (Reference ID: ${error.referenceId})`}
          action={
            <div className="flex flex-wrap gap-2">
              <Link
                href="/recruiter/dashboard"
                className="rq-focus inline-flex items-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-secondary"
              >
                Back to Dashboard
              </Link>
              {error.status >= 500 && (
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

  const startIdx =
    data && data.total_count > 0 ? (data.page - 1) * data.page_size + 1 : 0;
  const endIdx = data
    ? Math.min(data.total_count, data.page * data.page_size)
    : 0;

  return (
    <EvaluationShell
      title="AI Candidate Matching & Ranked Leaderboard"
      subtitle={subtitle}
      headerRight={headerRight}
    >
      <AdvisoryDisclaimer />

      <FilterBar
        filters={filters}
        onChange={updateUrlFilters}
        onReset={resetFilters}
      />

      <LeaderboardTable
        rows={data?.items ?? []}
        blindModeActive={data?.blind_mode_active ?? true}
        canOverride={capabilities.can_override}
        loading={loading}
        onResetFilters={resetFilters}
      />

      {data && data.total_count > 0 && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-3.5 shadow-xs sm:flex-row">
          <p className="text-xs tabular-nums text-[#64748B]">
            Showing <strong className="text-[#0F172A]">{startIdx}</strong>–
            <strong className="text-[#0F172A]">{endIdx}</strong> of{" "}
            <strong className="text-[#0F172A]">
              {data.total_count.toLocaleString()}
            </strong>{" "}
            applicants · Advisory Shortlist Target: ≥ 75%
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <div className="w-36">
              <Select
                aria-label="Rows per page"
                value={filters.pageSize}
                options={PAGE_SIZE_OPTIONS}
                onChange={(e) =>
                  updateUrlFilters({
                    pageSize: Number(e.target.value),
                    page: 1,
                  })
                }
              />
            </div>

            <Pagination
              page={data.page}
              totalPages={data.total_pages}
              onPageChange={(nextPage) => updateUrlFilters({ page: nextPage })}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={rescoreOpen}
        onClose={() => setRescoreOpen(false)}
        onConfirm={handleConfirmRescore}
        loading={rescoring}
        title="Re-score applicants against current requirements?"
        confirmLabel="Confirm re-score"
      >
        <p className="text-sm text-muted">
          This will queue active applicants for{" "}
          <strong className="text-foreground">{data?.job_title}</strong> to be
          evaluated against{" "}
          <strong className="text-foreground">
            Requirement v{data?.requirement_version}
          </strong>
          . Previous AI evaluations and human overrides remain preserved in the
          immutable history.
        </p>
      </ConfirmDialog>
    </EvaluationShell>
  );
}
