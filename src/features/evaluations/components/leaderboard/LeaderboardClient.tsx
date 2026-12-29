"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import {
  Badge,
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
import { BlindModeBanner } from "../blind/CandidateLabel";
import { AdvisoryDisclaimer } from "../common/AdvisoryDisclaimer";
import { DevRoleSwitcher } from "../common/DevRoleSwitcher";
import { FilterBar } from "./FilterBar";
import { LeaderboardTable } from "./LeaderboardTable";
import { OutdatedBadge } from "./OutdatedBadge";

const PAGE_SIZE_OPTIONS = [
  { value: 10, label: "10 / page" },
  { value: 25, label: "25 / page" },
  { value: 50, label: "50 / page" },
  { value: 100, label: "100 / page" },
] as const;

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
  const data = result.key === requestKey ? result.data : result.data;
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

  if (error) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <DevRoleSwitcher />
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
                href="/recruiter/rankings"
                className="rq-focus inline-flex items-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-secondary"
              >
                Back to Candidate Rankings
              </Link>
              {error.status >= 500 && (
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

  const startIdx =
    data && data.total_count > 0 ? (data.page - 1) * data.page_size + 1 : 0;
  const endIdx = data
    ? Math.min(data.total_count, data.page * data.page_size)
    : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <DevRoleSwitcher />

      {/* Breadcrumb & Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <Link
            href="/recruiter/rankings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Candidate Rankings
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {data?.job_title ?? "Loading requisition…"}
            </h1>
            {data && (
              <Badge variant="neutral">Req v{data.requirement_version}</Badge>
            )}
            {data && data.outdated_benchmark_count > 0 && (
              <OutdatedBadge count={data.outdated_benchmark_count} />
            )}
          </div>

          {data && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span>
                {data.department} · {data.location}
              </span>
              <span className="tabular-nums">
                Weights: Skills {data.scoring_weights.skills}% · Experience{" "}
                {data.scoring_weights.experience}% · Domain{" "}
                {data.scoring_weights.domain}% · Education{" "}
                {data.scoring_weights.education}%
              </span>
            </div>
          )}

          {data && (
            <div className="pt-1">
              <BlindModeBanner
                active={data.blind_mode_active}
                unmaskStage={data.unmask_stage}
              />
            </div>
          )}
        </div>

        {/* Explicit Re-score action (Recruiter only, BR-008) */}
        {capabilities.can_rescore && data && (
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              leftIcon={<RefreshCw />}
              onClick={() => setRescoreOpen(true)}
            >
              Re-score applicants
            </Button>
          </div>
        )}
      </div>

      <AdvisoryDisclaimer />

      <FilterBar
        filters={filters}
        onChange={updateUrlFilters}
        onReset={resetFilters}
      />

      <LeaderboardTable
        rows={data?.items ?? []}
        blindModeActive={data?.blind_mode_active ?? true}
        loading={loading}
        onResetFilters={resetFilters}
      />

      {/* Server-side Pagination Footer */}
      {data && data.total_count > 0 && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-card border border-border bg-surface px-4 py-3 sm:flex-row">
          <p className="text-sm tabular-nums text-muted">
            Showing <strong className="text-foreground">{startIdx}</strong>–
            <strong className="text-foreground">{endIdx}</strong> of{" "}
            <strong className="text-foreground">
              {data.total_count.toLocaleString()}
            </strong>{" "}
            applicants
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

      {/* Re-score Confirmation Modal (BR-008) */}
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
          . Previous AI evaluations and human overrides will remain preserved in
          the immutable history.
        </p>
      </ConfirmDialog>
    </div>
  );
}
