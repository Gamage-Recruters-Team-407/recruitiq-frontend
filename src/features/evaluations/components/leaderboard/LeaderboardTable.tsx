"use client";

import Link from "next/link";
import { Lock, UserCheck } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import type { RankedCandidateRow } from "../../types";
import { CandidateLabel } from "../blind/CandidateLabel";
import { ConfidenceChip } from "./ConfidenceChip";
import { OutdatedBadge } from "./OutdatedBadge";
import { TierBadge } from "./TierBadge";

function StatusCell({ row }: { row: RankedCandidateRow }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {row.status === "COMPLETED" && <Badge variant="success">Completed</Badge>}
      {(row.status === "PENDING" || row.status === "IN_PROGRESS") && (
        <Badge variant="information">Evaluating…</Badge>
      )}
      {row.status === "FALLBACK_COMPLETED" && (
        <Badge
          variant="warning"
          title="AI narrative unavailable; displaying deterministic semantic match score"
        >
          Score only
        </Badge>
      )}
      {row.status === "OUTDATED_BENCHMARK" && <OutdatedBadge />}
      {row.status === "FAILED" && <Badge variant="error">Failed</Badge>}

      {row.human_override_flag && (
        <Badge
          variant="warning"
          className="inline-flex items-center gap-1"
          title="Human override recorded alongside immutable AI baseline"
        >
          <UserCheck aria-hidden className="h-3 w-3" />
          Overridden
        </Badge>
      )}
      {row.locked_at && (
        <Badge
          variant="neutral"
          className="inline-flex items-center gap-1"
          title="Evaluation locked after final hiring decision"
        >
          <Lock aria-hidden className="h-3 w-3" />
          Locked
        </Badge>
      )}
    </div>
  );
}

export function LeaderboardTable({
  rows,
  blindModeActive,
  loading,
  onResetFilters,
}: {
  rows: RankedCandidateRow[];
  blindModeActive: boolean;
  loading?: boolean;
  onResetFilters?: () => void;
}) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading ranked candidates"
        className="space-y-3 rounded-card border border-border bg-surface p-6"
      >
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="No candidates match these filters"
        description="Try widening your score range, confidence band, or critical gap filters."
        action={
          onResetFilters ? (
            <Button variant="outline" onClick={onResetFilters}>
              Reset filters
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <Table aria-label="AI-ranked candidate leaderboard">
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Rank</TableHead>
          <TableHead>Candidate</TableHead>
          <TableHead>Compatibility</TableHead>
          <TableHead>Match Tier</TableHead>
          <TableHead>Mandatory</TableHead>
          <TableHead>Critical Gaps</TableHead>
          <TableHead>Exp</TableHead>
          <TableHead>Stage</TableHead>
          <TableHead>AI Confidence</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const isEvaluating =
            row.status === "PENDING" || row.status === "IN_PROGRESS";

          return (
            <TableRow
              key={row.evaluation_id}
              className="hover:bg-surface-secondary/50"
            >
              <TableCell className="font-semibold tabular-nums text-foreground">
                #{row.rank_position}
              </TableCell>

              <TableCell>
                <CandidateLabel
                  candidateLabel={row.candidate_label}
                  fullName={row.full_name}
                  blindModeActive={blindModeActive}
                />
              </TableCell>

              <TableCell>
                {isEvaluating ? (
                  <Skeleton className="h-5 w-20" />
                ) : row.composite_compatibility_score !== null ? (
                  <div className="flex min-w-[110px] flex-col gap-1">
                    <span className="font-semibold tabular-nums text-foreground">
                      {row.composite_compatibility_score.toFixed(1)}%
                    </span>
                    <div
                      aria-hidden
                      className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
                    >
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${Math.min(100, Math.max(0, row.composite_compatibility_score))}%`,
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </TableCell>

              <TableCell>
                <TierBadge
                  tier={row.match_tier}
                  capped={row.penalty_cap_applied}
                />
              </TableCell>

              <TableCell className="tabular-nums">
                {isEvaluating
                  ? "—"
                  : `${row.mandatory_met_count}/${row.mandatory_total_count}`}
              </TableCell>

              <TableCell className="tabular-nums">
                {isEvaluating ? (
                  "—"
                ) : (
                  <Badge
                    variant={
                      row.critical_gaps_count === 0 ? "success" : "warning"
                    }
                  >
                    {row.critical_gaps_count}
                  </Badge>
                )}
              </TableCell>

              <TableCell className="tabular-nums">
                {row.years_experience !== null
                  ? `${row.years_experience} yrs`
                  : "—"}
              </TableCell>

              <TableCell>{row.pipeline_stage}</TableCell>

              <TableCell>
                <ConfidenceChip
                  confidence={row.evaluation_confidence}
                  band={row.confidence_band}
                  lowConfidenceAlert={row.low_confidence_alert_flag}
                />
              </TableCell>

              <TableCell>
                <StatusCell row={row} />
              </TableCell>

              <TableCell className="text-right">
                {row.status === "FAILED" || isEvaluating ? (
                  <span className="text-xs text-muted">Unavailable</span>
                ) : (
                  <Link
                    href={`/recruiter/evaluations/${encodeURIComponent(row.evaluation_id)}`}
                    className="rq-focus inline-flex items-center rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-secondary"
                  >
                    View evaluation
                  </Link>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
