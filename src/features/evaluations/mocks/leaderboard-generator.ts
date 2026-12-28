import type {
  ConfidenceBand,
  EvaluationStatus,
  MatchTier,
  RankedCandidateRow,
  ResolvedRankingFilters,
} from "../types";

const CORE_BI_ROWS: RankedCandidateRow[] = [
  {
    rank_position: 1,
    evaluation_id: "eval-c1042",
    application_id: "app-c1042",
    candidate_label: "Candidate #C-1042",
    composite_compatibility_score: 84.6,
    match_tier: "STRONG_FIT",
    penalty_cap_applied: false,
    mandatory_met_count: 6,
    mandatory_total_count: 6,
    critical_gaps_count: 0,
    readiness_index_score: 82,
    years_experience: 7,
    pipeline_stage: "Screening",
    evaluation_confidence: 0.91,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    status: "COMPLETED",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: "2026-12-26T10:42:00.000Z",
  },
  {
    rank_position: 2,
    evaluation_id: "eval-blind-strict",
    application_id: "app-blind-01",
    candidate_label: "Candidate #A-8492",
    composite_compatibility_score: 81.2,
    match_tier: "STRONG_FIT",
    penalty_cap_applied: false,
    mandatory_met_count: 5,
    mandatory_total_count: 6,
    critical_gaps_count: 0,
    readiness_index_score: 79,
    years_experience: 6,
    pipeline_stage: "Screening",
    evaluation_confidence: 0.88,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    status: "COMPLETED",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: "2026-12-26T12:05:00.000Z",
  },
  {
    rank_position: 3,
    evaluation_id: "eval-outdated",
    application_id: "app-outdated-01",
    candidate_label: "Candidate #B-3317",
    composite_compatibility_score: 76.9,
    match_tier: "GOOD_FIT",
    penalty_cap_applied: false,
    mandatory_met_count: 5,
    mandatory_total_count: 6,
    critical_gaps_count: 1,
    readiness_index_score: 74,
    years_experience: 5,
    pipeline_stage: "Applied",
    evaluation_confidence: 0.79,
    confidence_band: "MEDIUM",
    low_confidence_alert_flag: false,
    status: "OUTDATED_BENCHMARK",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: "2026-12-22T09:00:00.000Z",
  },
  {
    rank_position: 4,
    evaluation_id: "eval-low-confidence",
    application_id: "app-lowconf-01",
    candidate_label: "Candidate #D-2290",
    composite_compatibility_score: 72.4,
    match_tier: "GOOD_FIT",
    penalty_cap_applied: false,
    mandatory_met_count: 4,
    mandatory_total_count: 6,
    critical_gaps_count: 1,
    readiness_index_score: 71,
    years_experience: 8,
    pipeline_stage: "Applied",
    evaluation_confidence: 0.62,
    confidence_band: "LOW",
    low_confidence_alert_flag: true,
    status: "COMPLETED",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: "2026-12-26T13:10:00.000Z",
  },
  {
    rank_position: 5,
    evaluation_id: "eval-fallback",
    application_id: "app-fallback-01",
    candidate_label: "Candidate #E-5521",
    composite_compatibility_score: 68.0,
    match_tier: "GOOD_FIT",
    penalty_cap_applied: true,
    mandatory_met_count: 4,
    mandatory_total_count: 6,
    critical_gaps_count: 2,
    readiness_index_score: 65,
    years_experience: 4,
    pipeline_stage: "Applied",
    evaluation_confidence: 0.55,
    confidence_band: "LOW",
    low_confidence_alert_flag: true,
    status: "FALLBACK_COMPLETED",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: "2026-12-26T15:00:00.000Z",
  },
  {
    rank_position: 6,
    evaluation_id: "eval-sparse-cv",
    application_id: "app-sparse-01",
    candidate_label: "Candidate #F-7710",
    composite_compatibility_score: 58.3,
    match_tier: "PARTIAL_FIT",
    penalty_cap_applied: false,
    mandatory_met_count: 3,
    mandatory_total_count: 6,
    critical_gaps_count: 2,
    readiness_index_score: 55,
    years_experience: 3,
    pipeline_stage: "Applied",
    evaluation_confidence: 0.66,
    confidence_band: "LOW",
    low_confidence_alert_flag: true,
    status: "COMPLETED",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: "2026-12-26T14:00:00.000Z",
  },
  {
    rank_position: 7,
    evaluation_id: "eval-locked",
    application_id: "app-locked-01",
    candidate_label: "Candidate #G-9901",
    full_name: "Amaya Fernando",
    composite_compatibility_score: 86.4,
    match_tier: "STRONG_FIT",
    penalty_cap_applied: false,
    mandatory_met_count: 6,
    mandatory_total_count: 6,
    critical_gaps_count: 0,
    readiness_index_score: 88,
    years_experience: 8,
    pipeline_stage: "Hired",
    evaluation_confidence: 0.94,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    status: "COMPLETED",
    human_override_flag: false,
    locked_at: "2026-12-27T16:00:00.000Z",
    evaluated_at: "2026-12-24T08:30:00.000Z",
  },
  {
    rank_position: 8,
    evaluation_id: "eval-pending-01",
    application_id: "app-pending-01",
    candidate_label: "Candidate #H-4402",
    composite_compatibility_score: null,
    match_tier: null,
    penalty_cap_applied: false,
    mandatory_met_count: 0,
    mandatory_total_count: 6,
    critical_gaps_count: 0,
    readiness_index_score: null,
    years_experience: null,
    pipeline_stage: "Applied",
    evaluation_confidence: null,
    confidence_band: null,
    low_confidence_alert_flag: false,
    status: "IN_PROGRESS",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: null,
  },
  {
    rank_position: 9,
    evaluation_id: "eval-failed-01",
    application_id: "app-failed-01",
    candidate_label: "Candidate #J-9012",
    composite_compatibility_score: null,
    match_tier: null,
    penalty_cap_applied: false,
    mandatory_met_count: 0,
    mandatory_total_count: 6,
    critical_gaps_count: 0,
    readiness_index_score: null,
    years_experience: 4,
    pipeline_stage: "Applied",
    evaluation_confidence: null,
    confidence_band: null,
    low_confidence_alert_flag: false,
    status: "FAILED",
    human_override_flag: false,
    locked_at: null,
    evaluated_at: null,
  },
];

const FRONTEND_ROWS: RankedCandidateRow[] = [
  {
    rank_position: 1,
    evaluation_id: "eval-normal-unmasked",
    application_id: "app-unmasked-01",
    candidate_label: "Candidate #A-8492",
    full_name: "Nimal Perera",
    composite_compatibility_score: 81.2,
    match_tier: "STRONG_FIT",
    penalty_cap_applied: false,
    mandatory_met_count: 5,
    mandatory_total_count: 6,
    critical_gaps_count: 0,
    readiness_index_score: 80,
    years_experience: 6,
    pipeline_stage: "Shortlisted",
    evaluation_confidence: 0.88,
    confidence_band: "HIGH",
    low_confidence_alert_flag: false,
    status: "COMPLETED",
    human_override_flag: true,
    locked_at: null,
    evaluated_at: "2026-12-26T11:20:00.000Z",
  },
];

const STAGES = ["Applied", "Screening", "Shortlisted", "Interview"] as const;

function tierFromScore(score: number): MatchTier {
  if (score >= 80) return "STRONG_FIT";
  if (score >= 65) return "GOOD_FIT";
  if (score >= 45) return "PARTIAL_FIT";
  return "LOW_FIT";
}

function bandFromConfidence(conf: number): ConfidenceBand {
  if (conf >= 0.85) return "HIGH";
  if (conf >= 0.7) return "MEDIUM";
  return "LOW";
}

let cached2000Rows: RankedCandidateRow[] | null = null;

/**
 * Deterministic 2,000-applicant leaderboard fixture (NFR-PERF-003).
 * Uses a simple deterministic LCG so repeated runs yield identical ordering and scores.
 */
export function getScale2000LeaderboardRows(): RankedCandidateRow[] {
  if (cached2000Rows) return cached2000Rows;

  const rows: RankedCandidateRow[] = [];
  let seed = 16042;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 2000; i++) {
    // Monotonically descending deterministic scores from 96.0 down to 24.0
    const score = Number((96 - (i / 1999) * 72).toFixed(1));
    const conf = Number((0.55 + nextRand() * 0.42).toFixed(2));
    const mandatoryTotal = 6;
    const mandatoryMet = Math.min(
      mandatoryTotal,
      Math.max(1, Math.round((score / 100) * mandatoryTotal)),
    );
    const criticalGaps = Math.max(0, mandatoryTotal - mandatoryMet - 1);
    const stage = STAGES[i % STAGES.length];
    const status: EvaluationStatus =
      i % 97 === 0 ? "FALLBACK_COMPLETED" : "COMPLETED";
    const padded = String(i + 1).padStart(4, "0");

    rows.push({
      rank_position: i + 1,
      evaluation_id: `eval-scale-${padded}`,
      application_id: `app-scale-${padded}`,
      candidate_label: `Candidate #S-${padded}`,
      composite_compatibility_score: score,
      match_tier: tierFromScore(score),
      penalty_cap_applied: score <= 69 && criticalGaps >= 2,
      mandatory_met_count: mandatoryMet,
      mandatory_total_count: mandatoryTotal,
      critical_gaps_count: criticalGaps,
      readiness_index_score: Math.max(20, Math.min(100, Math.round(score - 2 + nextRand() * 4))),
      years_experience: 1 + (i % 12),
      pipeline_stage: stage,
      evaluation_confidence: conf,
      confidence_band: bandFromConfidence(conf),
      low_confidence_alert_flag: conf < 0.7,
      status,
      human_override_flag: i % 41 === 0,
      locked_at: null,
      evaluated_at: "2026-12-28T07:00:00.000Z",
    });
  }

  cached2000Rows = rows;
  return rows;
}

export function getMockRowsForJob(jobId: string): RankedCandidateRow[] {
  switch (jobId) {
    case "job-bi-analyst":
      return CORE_BI_ROWS;
    case "job-frontend-eng":
      return FRONTEND_ROWS;
    case "job-scale-2000":
      return getScale2000LeaderboardRows();
    default:
      return [];
  }
}

/**
 * Simulates server-side filtering, sorting, and pagination (NFR-PERF-003).
 */
export function filterAndPaginateRows(
  rows: RankedCandidateRow[],
  filters: ResolvedRankingFilters,
): { items: RankedCandidateRow[]; total_count: number; total_pages: number } {
  const query = filters.search?.trim().toLowerCase();

  const filtered = rows.filter((row) => {
    if (filters.tier && row.match_tier !== filters.tier) return false;
    if (
      filters.minScore !== undefined &&
      (row.composite_compatibility_score === null ||
        row.composite_compatibility_score < filters.minScore)
    ) {
      return false;
    }
    if (
      filters.maxCriticalGaps !== undefined &&
      row.critical_gaps_count > filters.maxCriticalGaps
    ) {
      return false;
    }
    if (filters.confidence && row.confidence_band !== filters.confidence) {
      return false;
    }
    if (filters.stage && row.pipeline_stage !== filters.stage) {
      return false;
    }
    if (filters.lowConfidenceOnly && !row.low_confidence_alert_flag) {
      return false;
    }
    if (query) {
      const hay = `${row.candidate_label} ${row.full_name ?? ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const dir = filters.sortDir === "desc" ? -1 : 1;
  const sorted = [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "score":
        return (
          ((a.composite_compatibility_score ?? -1) -
            (b.composite_compatibility_score ?? -1)) *
          dir
        );
      case "confidence":
        return (
          ((a.evaluation_confidence ?? -1) - (b.evaluation_confidence ?? -1)) *
          dir
        );
      case "readiness":
        return (
          ((a.readiness_index_score ?? -1) - (b.readiness_index_score ?? -1)) *
          dir
        );
      case "rank":
      default:
        return (a.rank_position - b.rank_position) * dir;
    }
  });

  const total_count = sorted.length;
  const total_pages = total_count === 0 ? 0 : Math.ceil(total_count / filters.pageSize);
  const start = (filters.page - 1) * filters.pageSize;
  const items = sorted.slice(start, start + filters.pageSize);

  return { items, total_count, total_pages };
}
