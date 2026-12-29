import { z } from "zod";
import { ConfidenceBandSchema, MatchTierSchema } from "./enums";

/**
 * FR-EVL-008: Candidate Decision Profile
 * Consolidates 4 visually distinct sections (3 AI-generated + 1 Human Interview Panel).
 * AI and human scores are NEVER blended into a single opaque number.
 */
export const SemanticMatchSectionSchema = z.object({
  source: z.literal("AI_SEMANTIC_MATCH"),
  match_id: z.string().min(1),
  composite_score: z.number().min(0).max(100),
  match_tier: MatchTierSchema,
  score_skills: z.number().min(0).max(100),
  score_experience: z.number().min(0).max(100),
  score_domain: z.number().min(0).max(100),
  score_education: z.number().min(0).max(100),
  mandatory_met_count: z.number().int().min(0),
  mandatory_total_count: z.number().int().min(0),
  model_version: z.string().min(1),
  computed_at: z.string().datetime(),
});
export type SemanticMatchSection = z.infer<typeof SemanticMatchSectionSchema>;

export const AiEvaluationSummarySectionSchema = z.object({
  source: z.literal("AI_COMPETENCY_EVALUATION"),
  evaluation_id: z.string().min(1),
  evaluation_version: z.number().int().positive(),
  match_tier: MatchTierSchema,
  evaluation_confidence: z.number().min(0).max(1),
  confidence_band: ConfidenceBandSchema,
  low_confidence_alert_flag: z.boolean(),
  executive_summary: z.string().min(1).nullable(),
  top_strengths: z.array(z.string().min(1)).max(5),
  human_override_flag: z.boolean(),
  human_override_rating: z.string().nullable(),
  evaluated_at: z.string().datetime(),
});
export type AiEvaluationSummarySection = z.infer<
  typeof AiEvaluationSummarySectionSchema
>;

export const SkillGapReadinessSectionSchema = z.object({
  source: z.literal("AI_SKILL_GAP"),
  gap_report_id: z.string().min(1),
  readiness_index_score: z.number().min(0).max(100),
  readiness_tier: z.string().min(1),
  mandatory_coverage_pct: z.number().min(0).max(100),
  critical_count: z.number().int().min(0),
  moderate_count: z.number().int().min(0),
  minor_count: z.number().int().min(0),
  analyzed_at: z.string().datetime(),
});
export type SkillGapReadinessSection = z.infer<
  typeof SkillGapReadinessSectionSchema
>;

export const CompetencyPanelRatingSchema = z.object({
  competency: z.string().min(1),
  average_score: z.number().min(1).max(5),
});
export type CompetencyPanelRating = z.infer<typeof CompetencyPanelRatingSchema>;

export const HumanInterviewPanelSectionSchema = z.object({
  source: z.literal("HUMAN_INTERVIEW_PANEL"),
  overall_panel_score: z.number().min(1).max(5),
  scale_max: z.literal(5),
  panelist_count: z.number().int().positive(),
  panel_recommendation: z.enum([
    "STRONG_PROCEED",
    "PROCEED",
    "HOLD",
    "DO_NOT_PROCEED",
  ]),
  competency_ratings: z.array(CompetencyPanelRatingSchema),
  last_submitted_at: z.string().datetime(),
});
export type HumanInterviewPanelSection = z.infer<
  typeof HumanInterviewPanelSectionSchema
>;

export const DecisionProfileResponseSchema = z.object({
  application_id: z.string().min(1),
  job_id: z.string().min(1),
  job_title: z.string().min(1),
  requirement_version: z.number().int().positive(),
  candidate_label: z.string().min(1),
  full_name: z.string().min(1).optional(),
  blind_mode_applied: z.boolean(),
  pipeline_stage: z.string().min(1),
  semantic_match: SemanticMatchSectionSchema.nullable(),
  ai_evaluation: AiEvaluationSummarySectionSchema.nullable(),
  skill_gap: SkillGapReadinessSectionSchema.nullable(),
  human_interview_panel: HumanInterviewPanelSectionSchema.nullable(),
});
export type DecisionProfileResponse = z.infer<
  typeof DecisionProfileResponseSchema
>;
