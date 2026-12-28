import { z } from "zod";
import {
  ConfidenceBandSchema,
  EvaluationStatusSchema,
  MatchTierSchema,
} from "./enums";

export const ScoringWeightsSchema = z
  .object({
    skills: z.number().int().min(0).max(100),
    experience: z.number().int().min(0).max(100),
    domain: z.number().int().min(0).max(100),
    education: z.number().int().min(0).max(100),
  })
  .refine(
    (w) => w.skills + w.experience + w.domain + w.education === 100,
    { message: "BR-004: Requisition pillar weights must sum to exactly 100%" },
  );
export type ScoringWeights = z.infer<typeof ScoringWeightsSchema>;

export const JobRankingSummarySchema = z.object({
  job_id: z.string().min(1),
  job_title: z.string().min(1),
  department: z.string().min(1),
  location: z.string().min(1),
  employment_type: z.string().min(1),
  requirement_version: z.number().int().positive(),
  scoring_weights: ScoringWeightsSchema,
  applicant_count: z.number().int().min(0),
  evaluated_count: z.number().int().min(0),
  new_evaluations_today: z.number().int().min(0),
  low_confidence_count: z.number().int().min(0),
  outdated_benchmark_count: z.number().int().min(0),
  blind_mode_active: z.boolean(),
  unmask_stage: z.string().min(1),
  last_scored_at: z.string().datetime().nullable(),
});
export type JobRankingSummary = z.infer<typeof JobRankingSummarySchema>;

export const RankedCandidateRowSchema = z.object({
  rank_position: z.number().int().positive(),
  evaluation_id: z.string().min(1),
  application_id: z.string().min(1),
  candidate_label: z.string().min(1),
  full_name: z.string().min(1).optional(),
  composite_compatibility_score: z.number().min(0).max(100).nullable(),
  match_tier: MatchTierSchema.nullable(),
  penalty_cap_applied: z.boolean(),
  mandatory_met_count: z.number().int().min(0),
  mandatory_total_count: z.number().int().min(0),
  critical_gaps_count: z.number().int().min(0),
  readiness_index_score: z.number().min(0).max(100).nullable(),
  years_experience: z.number().min(0).nullable(),
  pipeline_stage: z.string().min(1),
  evaluation_confidence: z.number().min(0).max(1).nullable(),
  confidence_band: ConfidenceBandSchema.nullable(),
  low_confidence_alert_flag: z.boolean(),
  status: EvaluationStatusSchema,
  human_override_flag: z.boolean(),
  locked_at: z.string().datetime().nullable(),
  evaluated_at: z.string().datetime().nullable(),
});
export type RankedCandidateRow = z.infer<typeof RankedCandidateRowSchema>;

export const RankingSortFieldSchema = z.enum([
  "rank",
  "score",
  "confidence",
  "readiness",
]);
export type RankingSortField = z.infer<typeof RankingSortFieldSchema>;

export const RankingFiltersSchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
  sort: RankingSortFieldSchema.default("rank"),
  sortDir: z.enum(["asc", "desc"]).default("asc"),
  tier: MatchTierSchema.optional(),
  minScore: z.number().min(0).max(100).optional(),
  maxCriticalGaps: z.number().int().min(0).optional(),
  confidence: ConfidenceBandSchema.optional(),
  stage: z.string().min(1).optional(),
  lowConfidenceOnly: z.boolean().optional(),
  search: z.string().optional(),
});
export type RankingFilters = z.input<typeof RankingFiltersSchema>;
export type ResolvedRankingFilters = z.output<typeof RankingFiltersSchema>;

export const RankedLeaderboardResponseSchema = z.object({
  job_id: z.string().min(1),
  job_title: z.string().min(1),
  department: z.string().min(1),
  location: z.string().min(1),
  requirement_version: z.number().int().positive(),
  scoring_weights: ScoringWeightsSchema,
  blind_mode_active: z.boolean(),
  unmask_stage: z.string().min(1),
  outdated_benchmark_count: z.number().int().min(0),
  last_scored_at: z.string().datetime().nullable(),
  page: z.number().int().positive(),
  page_size: z.number().int().positive(),
  total_count: z.number().int().min(0),
  total_pages: z.number().int().min(0),
  items: z.array(RankedCandidateRowSchema),
});
export type RankedLeaderboardResponse = z.infer<
  typeof RankedLeaderboardResponseSchema
>;
