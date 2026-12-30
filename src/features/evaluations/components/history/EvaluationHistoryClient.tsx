"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Clock,
  Cpu,
  History,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import { getEvaluationHistory } from "../../services";
import {
  EvaluationApiError,
  type EvaluationHistoryResponse,
  type EvaluationHistoryVersion,
  type EvaluationOverrideRecord,
} from "../../types";
import {
  formatConfidencePercent,
  formatDisplayDateTime,
} from "../../utils";
import { CandidateLabel } from "../blind/CandidateLabel";
import { EvaluationShell } from "../common/EvaluationShell";
import { AiGeneratedTag, HumanTag } from "../common/SourceTag";
import { TierBadge } from "../leaderboard/TierBadge";
import { OVERRIDE_RATING_LABELS } from "../override/ScoreComparison";

type TimelineFilter = "ALL" | "AI_VERSIONS" | "OVERRIDES";

type TimelineEntry =
  | {
      kind: "AI_VERSION";
      timestamp: string;
      key: string;
      version: EvaluationHistoryVersion;
    }
  | {
      kind: "OVERRIDE";
      timestamp: string;
      key: string;
      override: EvaluationOverrideRecord;
    };

/**
 * FR-EVL-007 & BR-016: Append-only, read-only evaluation version and human override timeline.
 * No edit or delete affordances exist anywhere on this page.
 */
export function EvaluationHistoryClient({
  evaluationId,
}: {
  evaluationId: string;
}) {
  const { user } = useMockSession();
  const [filter, setFilter] = useState<TimelineFilter>("ALL");
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = `${evaluationId}|${user.role}|${user.userId}|${reloadTick}`;
  const [result, setResult] = useState<{
    key: string;
    data: EvaluationHistoryResponse | null;
    error: EvaluationApiError | null;
  }>({ key: "", data: null, error: null });

  const loading = result.key !== requestKey;
  const history = result.key === requestKey ? result.data : null;
  const error = result.key === requestKey ? result.error : null;

  useEffect(() => {
    let active = true;

    getEvaluationHistory(evaluationId, user)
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
                referenceId: "HIST-ERR-500",
                kind: "SERVER_ERROR",
                userMessage: "Unable to load evaluation history.",
              });
        setResult({ key: requestKey, data: null, error: mapped });
      });

    return () => {
      active = false;
    };
  }, [evaluationId, user, requestKey]);

  const entries = useMemo<TimelineEntry[]>(() => {
    if (!history) return [];

    const combined: TimelineEntry[] = [
      ...history.versions.map((v) => ({
        kind: "AI_VERSION" as const,
        timestamp: v.created_at,
        key: `ver-${v.evaluation_id}-v${v.evaluation_version}`,
        version: v,
      })),
      ...history.overrides.map((o) => ({
        kind: "OVERRIDE" as const,
        timestamp: o.overridden_at,
        key: `ovr-${o.override_id}`,
        override: o,
      })),
    ];

    // Newest first
    combined.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );

    if (filter === "AI_VERSIONS") {
      return combined.filter((e) => e.kind === "AI_VERSION");
    }
    if (filter === "OVERRIDES") {
      return combined.filter((e) => e.kind === "OVERRIDE");
    }
    return combined;
  }, [history, filter]);

  if (loading) {
    return (
      <EvaluationShell
        title="Evaluation & Override History"
        subtitle="Immutable append-only AI versions and audited human overrides"
      >
        <div role="status" aria-label="Loading evaluation history" className="space-y-4">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </EvaluationShell>
    );
  }

  if (error || !history) {
    return (
      <EvaluationShell
        title="Evaluation & Override History"
        subtitle="Immutable append-only AI versions and audited human overrides"
      >
        <ErrorState
          title={
            error?.status === 403
              ? "Access denied"
              : error?.status === 404
                ? "Evaluation history not found"
                : "Unable to load history"
          }
          description={
            error
              ? `${error.userMessage} (Reference ID: ${error.referenceId})`
              : "The requested evaluation history could not be loaded."
          }
          action={
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/recruiter/evaluations/${encodeURIComponent(evaluationId)}`}
                className="rq-focus inline-flex items-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-secondary"
              >
                Back to Evaluation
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
      title="Evaluation & Override History"
      subtitle={`${history.job_title} · Append-only compliance timeline`}
      headerRight={
        <Link
          href="/recruiter/evaluations/history"
          className="inline-flex h-9 items-center rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
        >
          All Evaluation Runs
        </Link>
      }
    >
      <div className="space-y-2">
        <Link
          href={`/recruiter/evaluations/${encodeURIComponent(history.evaluation_id)}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          Back to evaluation scorecard
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <History aria-hidden className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                Immutable Audit Timeline
              </h2>
            </div>
            <p className="text-xs text-muted">{history.job_title}</p>
          </div>

          <CandidateLabel
            candidateLabel={history.candidate_label}
            fullName={history.full_name}
            blindModeActive={history.blind_mode_applied}
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div
        role="group"
        aria-label="Filter history entries"
        className="flex flex-wrap items-center gap-2"
      >
        <Button
          size="sm"
          variant={filter === "ALL" ? "primary" : "outline"}
          onClick={() => setFilter("ALL")}
        >
          All ({history.versions.length + history.overrides.length})
        </Button>
        <Button
          size="sm"
          variant={filter === "AI_VERSIONS" ? "primary" : "outline"}
          onClick={() => setFilter("AI_VERSIONS")}
        >
          AI versions ({history.versions.length})
        </Button>
        <Button
          size="sm"
          variant={filter === "OVERRIDES" ? "primary" : "outline"}
          onClick={() => setFilter("OVERRIDES")}
        >
          Human overrides ({history.overrides.length})
        </Button>
      </div>

      {/* Vertical Chronological Timeline (Newest First) */}
      {entries.length === 0 ? (
        <EmptyState
          title="No matching history entries"
          description={
            filter === "OVERRIDES"
              ? "No human overrides have been recorded for this evaluation."
              : "No evaluation versions found."
          }
        />
      ) : (
        <ol
          aria-label="Chronological evaluation and override timeline"
          className="relative space-y-4 border-l-2 border-border pl-6"
        >
          {entries.map((entry) => {
            if (entry.kind === "AI_VERSION") {
              const v = entry.version;
              return (
                <li key={entry.key} className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-[33px] top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-violet-600 bg-surface"
                  >
                    <Sparkles className="h-2.5 w-2.5 text-violet-700" />
                  </span>

                  <Card className="border-violet-200/80">
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <AiGeneratedTag
                              label={`Evaluation v${v.evaluation_version}`}
                            />
                            <span className="text-sm font-semibold text-foreground">
                              {v.trigger_label}
                            </span>
                          </div>
                          <p
                            className="inline-flex items-center gap-1.5 text-xs text-muted"
                            title={`UTC: ${v.created_at}`}
                          >
                            <Clock aria-hidden className="h-3.5 w-3.5" />
                            <span>{formatDisplayDateTime(v.created_at)}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="text-lg font-bold tabular-nums text-violet-950">
                            {v.composite_compatibility_score.toFixed(1)}%
                          </span>
                          <TierBadge tier={v.match_tier} />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-2.5 text-xs text-muted">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Cpu aria-hidden className="h-3.5 w-3.5" />
                            {v.prompt_model_version}
                          </span>
                          <span>Policy {v.scoring_policy_version}</span>
                          <span>Req v{v.requirement_version}</span>
                          <span className="font-mono">{v.cv_snapshot_id}</span>
                          <span>
                            Confidence:{" "}
                            <strong className="text-foreground">
                              {formatConfidencePercent(v.evaluation_confidence)}
                            </strong>
                          </span>
                        </div>

                        {v.evaluation_id === history.evaluation_id && (
                          <Link
                            href={`/recruiter/evaluations/${encodeURIComponent(v.evaluation_id)}`}
                            className="font-semibold text-primary hover:underline"
                          >
                            View this version
                          </Link>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </li>
              );
            }

            const o = entry.override;
            return (
              <li key={entry.key} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[33px] top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-amber-600 bg-surface"
                >
                  <UserCheck className="h-2.5 w-2.5 text-amber-800" />
                </span>

                <Card className="border-amber-300 bg-amber-50/40">
                  <CardContent className="space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <HumanTag label="Human Override" />
                          <span className="text-sm font-semibold text-amber-950">
                            {o.overridden_by_name}
                          </span>
                          <Badge variant="neutral">
                            {o.actor_role.replace("_", " ")}
                          </Badge>
                        </div>
                        <p
                          className="inline-flex items-center gap-1.5 text-xs text-amber-900/80"
                          title={`UTC: ${o.overridden_at}`}
                        >
                          <Clock aria-hidden className="h-3.5 w-3.5" />
                          <span>{formatDisplayDateTime(o.overridden_at)}</span>
                        </p>
                      </div>

                      <Badge variant="warning">
                        Adjusted: {OVERRIDE_RATING_LABELS[o.override_rating]}
                      </Badge>
                    </div>

                    <p className="text-sm text-foreground">
                      <strong className="font-semibold">Reason:</strong>{" "}
                      {o.reason_label}
                    </p>

                    {o.commentary && (
                      <blockquote className="rounded-md border-l-4 border-amber-500 bg-surface p-2.5 text-sm italic text-foreground">
                        “{o.commentary}”
                      </blockquote>
                    )}

                    <p className="font-mono text-xs text-muted">
                      Audit log ID: {o.audit_log_id}
                    </p>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      )}

      {/* Append-only guarantee footer */}
      <footer className="flex items-center gap-2 rounded-lg border border-border bg-surface-secondary/60 px-4 py-3 text-xs text-muted">
        <ShieldCheck aria-hidden className="h-4 w-4 shrink-0 text-slate-600" />
        <span>
          History is append-only and cannot be edited or deleted (BR-016).
          Original AI evaluation baselines are permanently preserved.
        </span>
      </footer>
    </EvaluationShell>
  );
}
