"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Briefcase,
  ClockAlert,
  EyeOff,
  Sparkles,
} from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  SearchInput,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import { listRankingJobs } from "../../services";
import { EvaluationApiError, type JobRankingSummary } from "../../types";
import { AdvisoryDisclaimer } from "../common/AdvisoryDisclaimer";
import { DevRoleSwitcher } from "../common/DevRoleSwitcher";
import { OutdatedBadge } from "./OutdatedBadge";

export function RankingsDashboardClient() {
  const { user } = useMockSession();
  const [search, setSearch] = useState("");
  const requestKey = `${user.role}|${user.userId}`;
  const [result, setResult] = useState<{
    key: string;
    jobs: JobRankingSummary[];
    error: EvaluationApiError | null;
  }>({ key: "", jobs: [], error: null });

  const loading = result.key !== requestKey;
  const jobs = useMemo(
    () => (result.key === requestKey ? result.jobs : []),
    [result, requestKey],
  );
  const error = result.key === requestKey ? result.error : null;

  useEffect(() => {
    let active = true;

    listRankingJobs(user)
      .then((res) => {
        if (!active) return;
        setResult({ key: requestKey, jobs: res, error: null });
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
                referenceId: "DASH-ERR-500",
                kind: "SERVER_ERROR",
                userMessage: "Unable to load active job requisitions.",
              });
        setResult({ key: requestKey, jobs: [], error: mapped });
      });

    return () => {
      active = false;
    };
  }, [user, requestKey]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (job) =>
        job.job_title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q),
    );
  }, [jobs, search]);

  const stats = useMemo(() => {
    return jobs.reduce(
      (acc, job) => {
        acc.activeJobs += 1;
        acc.newToday += job.new_evaluations_today;
        acc.lowConfidence += job.low_confidence_count;
        acc.outdated += job.outdated_benchmark_count;
        return acc;
      },
      { activeJobs: 0, newToday: 0, lowConfidence: 0, outdated: 0 },
    );
  }, [jobs]);

  if (error) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <DevRoleSwitcher />
        <ErrorState
          title={
            error.status === 403
              ? "Access denied"
              : "Unable to load Candidate Rankings"
          }
          description={`${error.userMessage} (Reference ID: ${error.referenceId})`}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <DevRoleSwitcher />

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Candidate Rankings
        </h1>
        <p className="text-sm text-muted">
          Select a job requisition to inspect AI-ranked applicants, confidence
          indicators, and evidence-backed scorecards.
        </p>
      </header>

      <AdvisoryDisclaimer />

      {/* Summary Stat Cards */}
      <section
        aria-label="Ranking summary metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Active Jobs
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {loading ? "—" : stats.activeJobs}
              </p>
            </div>
            <Briefcase aria-hidden className="h-6 w-6 text-blue-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                New Evaluations Today
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {loading ? "—" : stats.newToday}
              </p>
            </div>
            <Sparkles aria-hidden className="h-6 w-6 text-violet-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Low-Confidence Reviews
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {loading ? "—" : stats.lowConfidence}
              </p>
            </div>
            <AlertTriangle aria-hidden className="h-6 w-6 text-amber-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Outdated Benchmarks
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {loading ? "—" : stats.outdated}
              </p>
            </div>
            <ClockAlert aria-hidden className="h-6 w-6 text-amber-700" />
          </CardContent>
        </Card>
      </section>

      {/* Searchable Job Requisition Selector */}
      <div className="max-w-md">
        <SearchInput
          label="Filter requisitions"
          placeholder="Search by job title, department, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-3 rounded-card border border-border bg-surface p-6">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          title="No active job requisitions found"
          description={
            search
              ? "No requisitions match your search query."
              : "Published requisitions with applicants will appear here."
          }
        />
      ) : (
        <Table aria-label="Job requisitions with candidate rankings">
          <TableHeader>
            <TableRow>
              <TableHead>Job Requisition</TableHead>
              <TableHead>Version & Weights</TableHead>
              <TableHead>Applicants</TableHead>
              <TableHead>Screening Mode</TableHead>
              <TableHead>Alerts</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredJobs.map((job) => (
              <TableRow
                key={job.job_id}
                className="hover:bg-surface-secondary/50"
              >
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold text-foreground">
                      {job.job_title}
                    </span>
                    <span className="text-xs text-muted">
                      {job.department} · {job.location} · {job.employment_type}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Badge variant="neutral" className="w-fit">
                      Req v{job.requirement_version}
                    </Badge>
                    <span className="text-xs tabular-nums text-muted">
                      {job.scoring_weights.skills}/{job.scoring_weights.experience}
                      /{job.scoring_weights.domain}/{job.scoring_weights.education}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="tabular-nums">
                  <span className="font-semibold text-foreground">
                    {job.evaluated_count.toLocaleString()}
                  </span>
                  <span className="text-muted">
                    {" "}
                    / {job.applicant_count.toLocaleString()} evaluated
                  </span>
                </TableCell>

                <TableCell>
                  {job.blind_mode_active ? (
                    <Badge
                      variant="information"
                      className="inline-flex items-center gap-1"
                    >
                      <EyeOff aria-hidden className="h-3 w-3" />
                      Blind (until {job.unmask_stage})
                    </Badge>
                  ) : (
                    <Badge variant="neutral">Standard</Badge>
                  )}
                </TableCell>

                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    {job.outdated_benchmark_count > 0 && (
                      <OutdatedBadge count={job.outdated_benchmark_count} />
                    )}
                    {job.low_confidence_count > 0 && (
                      <Badge variant="warning">
                        {job.low_confidence_count} low confidence
                      </Badge>
                    )}
                    {job.outdated_benchmark_count === 0 &&
                      job.low_confidence_count === 0 && (
                        <Badge variant="success">Up to date</Badge>
                      )}
                  </div>
                </TableCell>

                <TableCell className="text-right">
                  <Link
                    href={`/recruiter/jobs/${encodeURIComponent(job.job_id)}/rankings`}
                    className="rq-focus inline-flex items-center rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-inverse hover:bg-primary-hover"
                  >
                    View rankings
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
