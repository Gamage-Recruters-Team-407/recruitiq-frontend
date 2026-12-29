"use client";

import Link from "next/link";
import { Lock, TriangleAlert, UserCheck } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Skeleton,
} from "@/components/ui";
import type { RankedCandidateRow } from "../../types";
import { formatConfidencePercent } from "../../utils";
import { CandidateLabel } from "../blind/CandidateLabel";
import { OutdatedBadge } from "./OutdatedBadge";

function scoreColorClasses(score: number | null) {
  if (score === null) {
    return { text: "text-slate-500", bar: "bg-slate-300" };
  }
  if (score >= 80) {
    return { text: "text-[#16A34A]", bar: "bg-[#16A34A]" };
  }
  if (score >= 65) {
    return { text: "text-[#2563EB]", bar: "bg-[#2563EB]" };
  }
  if (score >= 45) {
    return { text: "text-[#B45309]", bar: "bg-[#D97706]" };
  }
  return { text: "text-[#DC2626]", bar: "bg-[#DC2626]" };
}

function tierPill(row: RankedCandidateRow) {
  switch (row.match_tier) {
    case "STRONG_FIT":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534]">
          ★ Strong Fit
        </span>
      );
    case "GOOD_FIT":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
          ● Good Fit
        </span>
      );
    case "PARTIAL_FIT":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
          ▲ Partial Fit
        </span>
      );
    case "LOW_FIT":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-semibold text-[#991B1B]">
          ✕ Low Fit
        </span>
      );
    default:
      return <Badge variant="neutral">Pending</Badge>;
  }
}

/**
 * Figma Frame 430:466 ("04 — AI Candidate-Job Matching & Ranking Leaderboard") table.
 */
export function LeaderboardTable({
  rows,
  blindModeActive,
  canOverride = true,
  loading,
  onResetFilters,
}: {
  rows: RankedCandidateRow[];
  blindModeActive: boolean;
  canOverride?: boolean;
  loading?: boolean;
  onResetFilters?: () => void;
}) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading ranked candidates"
        className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-6"
      >
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="No candidates match these filters"
        description="Try widening your compatibility score range, confidence band, or critical gap filters."
        action={
          onResetFilters ? (
            <Button variant="outline" onClick={onResetFilters}>
              Reset All Filters
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div
      className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-xs"
      tabIndex={0}
      role="region"
      aria-label="AI-ranked candidate leaderboard"
    >
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
            <th className="px-4 py-3.5">Rank</th>
            <th className="px-4 py-3.5">
              {blindModeActive ? "Candidate (Blind ID)" : "Candidate"}
            </th>
            <th className="px-4 py-3.5">Compatibility Score</th>
            <th className="px-4 py-3.5">Mandatory</th>
            <th className="px-4 py-3.5">Gaps</th>
            <th className="px-4 py-3.5">AI Conf.</th>
            <th className="px-4 py-3.5">Stage & Status</th>
            <th className="px-4 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9]">
          {rows.map((row) => {
            const isEvaluating =
              row.status === "PENDING" || row.status === "IN_PROGRESS";
            const colors = scoreColorClasses(row.composite_compatibility_score);
            const isTopRank = row.rank_position === 1;
            const isHighlighted = row.evaluation_id === "eval-c1042";

            return (
              <tr
                key={row.evaluation_id}
                className={
                  isHighlighted
                    ? "bg-[#EFF6FF]/65 transition-colors hover:bg-[#EFF6FF]"
                    : "transition-colors hover:bg-[#F8FAFC]"
                }
              >
                {/* Rank Badge (Figma #1 dark navy pill, others soft slate) */}
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                      isTopRank
                        ? "bg-[#101D36] text-white"
                        : "bg-[#F1F5F9] text-[#0F172A]"
                    }`}
                  >
                    #{row.rank_position}
                  </span>
                </td>

                {/* Candidate Label + Exp */}
                <td className="px-4 py-3.5">
                  <CandidateLabel
                    candidateLabel={row.candidate_label}
                    fullName={row.full_name}
                    blindModeActive={blindModeActive}
                  />
                  {row.years_experience !== null && (
                    <span className="text-[11px] text-[#64748B]">
                      {row.years_experience} yrs exp
                    </span>
                  )}
                </td>

                {/* Compatibility Score + Tier Pill + Matching Horizontal Bar */}
                <td className="px-4 py-3.5">
                  {isEvaluating ? (
                    <Skeleton className="h-6 w-28" />
                  ) : row.composite_compatibility_score !== null ? (
                    <div className="min-w-[160px] space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-bold tabular-nums ${colors.text}`}
                        >
                          {row.composite_compatibility_score.toFixed(1)}%
                        </span>
                        {tierPill(row)}
                        {row.penalty_cap_applied && (
                          <Badge variant="warning">Capped</Badge>
                        )}
                      </div>
                      <div
                        aria-hidden
                        className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
                      >
                        <div
                          className={`h-full rounded-full ${colors.bar}`}
                          style={{
                            width: `${Math.min(100, Math.max(0, row.composite_compatibility_score))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-[#64748B]">—</span>
                  )}
                </td>

                {/* Mandatory Skills Ratio */}
                <td className="px-4 py-3.5 font-semibold tabular-nums">
                  {isEvaluating ? (
                    "—"
                  ) : (
                    <span
                      className={
                        row.mandatory_met_count === row.mandatory_total_count
                          ? "text-[#16A34A]"
                          : "text-[#0F172A]"
                      }
                    >
                      {row.mandatory_met_count} / {row.mandatory_total_count}
                    </span>
                  )}
                </td>

                {/* Critical Gaps */}
                <td className="px-4 py-3.5 text-xs font-semibold tabular-nums">
                  {isEvaluating ? (
                    "—"
                  ) : row.critical_gaps_count === 0 ? (
                    <span className="text-[#16A34A]">0 Crit</span>
                  ) : row.critical_gaps_count === 1 ? (
                    <span className="text-[#B45309]">1 Crit</span>
                  ) : (
                    <span className="text-[#DC2626]">
                      {row.critical_gaps_count} Crit
                    </span>
                  )}
                </td>

                {/* Separate AI Confidence (violet / amber warning per Figma 430:466) */}
                <td className="px-4 py-3.5 text-xs font-semibold tabular-nums">
                  {row.evaluation_confidence !== null && row.confidence_band ? (
                    <span
                      className={`inline-flex items-center gap-1 ${
                        row.low_confidence_alert_flag
                          ? "text-[#B45309]"
                          : "text-[#7C3AED]"
                      }`}
                      title={
                        row.low_confidence_alert_flag
                          ? "Human Deep-Review Recommended (below confidence threshold)"
                          : "AI evaluation reliability confidence"
                      }
                    >
                      <span>
                        {formatConfidencePercent(row.evaluation_confidence)}{" "}
                        {row.confidence_band === "HIGH"
                          ? "High"
                          : row.confidence_band === "MEDIUM"
                            ? "Med"
                            : "Low"}
                      </span>
                      {row.low_confidence_alert_flag && (
                        <TriangleAlert aria-hidden className="h-3.5 w-3.5" />
                      )}
                    </span>
                  ) : (
                    <span className="text-[#64748B]">N/A</span>
                  )}
                </td>

                {/* Stage & Lifecycle Badges */}
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {row.low_confidence_alert_flag
                        ? "Needs Review"
                        : row.pipeline_stage}
                    </span>
                    {isEvaluating && (
                      <Badge variant="information">Evaluating…</Badge>
                    )}
                    {row.status === "FALLBACK_COMPLETED" && (
                      <Badge variant="warning">Score only</Badge>
                    )}
                    {row.status === "OUTDATED_BENCHMARK" && <OutdatedBadge />}
                    {row.status === "FAILED" && (
                      <Badge variant="error">Failed</Badge>
                    )}
                    {row.human_override_flag && (
                      <Badge
                        variant="warning"
                        className="inline-flex items-center gap-1"
                      >
                        <UserCheck aria-hidden className="h-3 w-3" />
                        Overridden
                      </Badge>
                    )}
                    {row.locked_at && (
                      <Badge
                        variant="neutral"
                        className="inline-flex items-center gap-1"
                      >
                        <Lock aria-hidden className="h-3 w-3" />
                        Locked
                      </Badge>
                    )}
                  </div>
                </td>

                {/* Actions (Figma Breakdown · Override links — NO Hire/Reject) */}
                <td className="px-4 py-3.5 text-right text-xs font-semibold">
                  {row.status === "FAILED" || isEvaluating ? (
                    <span className="text-[#64748B]">Unavailable</span>
                  ) : (
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/recruiter/evaluations/${encodeURIComponent(row.evaluation_id)}`}
                        className="text-[#2563EB] hover:underline"
                      >
                        Scorecard
                      </Link>
                      {canOverride && !row.locked_at && (
                        <>
                          <span aria-hidden className="text-slate-300">
                            ·
                          </span>
                          <Link
                            href={`/recruiter/evaluations/${encodeURIComponent(row.evaluation_id)}/override`}
                            className="text-[#2563EB] hover:underline"
                          >
                            Override
                          </Link>
                        </>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
