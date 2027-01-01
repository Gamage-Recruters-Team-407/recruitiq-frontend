import { z } from "zod";
import {
  ConfidenceBandSchema,
  DimensionKeySchema,
  DimensionScaleSchema,
  EvaluationStatusSchema,
  EvidenceMatchTypeSchema,
  MatchTierSchema,
  OverrideRatingSchema,
  ProficiencyLevelSchema,
  RecencyTagSchema,
  SkillEvidenceStatusSchema,
  SuggestedQuestionStatusSchema,
  UserRoleSchema,
  VerificationFlagCategorySchema,
} from "./enums";

export const EvidenceRefSchema = z.object({
  evidence_id: z.string().min(1),
  cv_snapshot_id: z.string().min(1),
  cv_section: z.string().min(1),
  source_label: z.string().min(1),
  verbatim_snippet: z.string().min(1),
  job_criterion: z.string().nullable().optional(),
  match_type: EvidenceMatchTypeSchema,
});
export type EvidenceRef = z.infer<typeof EvidenceRefSchema>;

export const DimensionScoreSchema = z.object({
  dimension: DimensionKeySchema,
  label: z.string().min(1),
  score: z.number().min(0).max(100),
  scale: DimensionScaleSchema,
  explanation: z.string().min(1),
  evidence_refs: z.array(EvidenceRefSchema),
});
export type DimensionScore = z.infer<typeof DimensionScoreSchema>;

export const StrengthItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  evidence_refs: z.array(EvidenceRefSchema),
});
export type StrengthItem = z.infer<typeof StrengthItemSchema>;

export const QualificationRiskSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  evidence_refs: z.array(EvidenceRefSchema),
});
export type QualificationRisk = z.infer<typeof QualificationRiskSchema>;

export const VerificationFlagSchema = z.object({
  id: z.string().min(1),
  category: VerificationFlagCategorySchema,
  text: z.string().min(1),
  evidence_refs: z.array(EvidenceRefSchema),
});
export type VerificationFlag = z.infer<typeof VerificationFlagSchema>;

export const RisksAndFlagsSchema = z.object({
  risks: z.array(QualificationRiskSchema),
  verification_flags: z.array(VerificationFlagSchema),
});
export type RisksAndFlags = z.infer<typeof RisksAndFlagsSchema>;

export const ProficiencyInferenceSchema = z.object({
  skill_id: z.string().min(1),
  skill_name: z.string().min(1),
  target_level: ProficiencyLevelSchema,
  inferred_level: ProficiencyLevelSchema.nullable(),
  recency_tag: RecencyTagSchema,
  evidence_status: SkillEvidenceStatusSchema,
  justification: z.string().min(1),
  confidence: ConfidenceBandSchema,
  evidence_refs: z.array(EvidenceRefSchema),
});
export type ProficiencyInference = z.infer<typeof ProficiencyInferenceSchema>;

export const SuggestedQuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  target_skill: z.string().min(1),
  rationale: z.string().min(1),
  strong_answer_indicators: z.array(z.string().min(1)).min(1),
  status: SuggestedQuestionStatusSchema,
  edited_text: z.string().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});
export type SuggestedQuestion = z.infer<typeof SuggestedQuestionSchema>;

export const RankComponentsSchema = z.object({
  dev15_composite_score: z.number().min(0).max(100),
  mandatory_coverage_ratio: z.number().min(0).max(1),
  proficiency_adjustment: z.number(),
  reranker_score: z.number().min(0).max(1).nullable(),
  penalty_cap_applied: z.boolean(),
  penalty_cap_value: z.number().min(0).max(100).nullable(),
  tie_break_keys: z.array(z.string()),
});
export type RankComponents = z.infer<typeof RankComponentsSchema>;

export const LatestOverrideSummarySchema = z.object({
  override_id: z.string().min(1),
  override_rating: OverrideRatingSchema,
  reason_code: z.string().min(1),
  reason_label: z.string().min(1),
  commentary: z.string().nullable(),
  overridden_by: z.string().min(1),
  overridden_by_name: z.string().min(1),
  actor_role: UserRoleSchema,
  overridden_at: z.string().datetime(),
  audit_log_id: z.string().min(1),
});
export type LatestOverrideSummary = z.infer<typeof LatestOverrideSummarySchema>;

export const EvaluationCapabilitiesSchema = z.object({
  can_view_leaderboard: z.boolean().optional(),
  can_view_scorecard: z.boolean(),
  can_view_questions: z.boolean(),
  can_edit_questions: z.boolean().optional(),
  can_override: z.boolean(),
  can_view_history: z.boolean(),
  can_view_decision_profile: z.boolean().optional(),
  can_rescore: z.boolean(),
  can_view_unmasked_pii: z.boolean().optional(),
  is_audit_view: z.boolean(),
  is_audit_only: z.boolean().optional(),
});
export type EvaluationCapabilities = z.infer<
  typeof EvaluationCapabilitiesSchema
>;

/**
 * CandidateEvaluation contract (SRS §12.5 + BR-007 version fields + §12.6/FR-EVL-006 blind safeguards).
 * When blind_mode_applied is true and identity has not been unmasked by the server,
 * full_name / email / phone / institution / graduation_year are omitted from the payload.
 */
export const CandidateEvaluationSchema = z
  .object({
    evaluation_id: z.string().min(1),
    tenant_id: z.string().min(1),
    application_id: z.string().min(1),
    job_id: z.string().min(1),
    job_title: z.string().min(1),
    match_id: z.string().min(1),
    gap_report_id: z.string().min(1),

    // Candidate identity — server-filtered in blind mode
    candidate_label: z.string().min(1),
    full_name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(1).optional(),
    institution: z.string().min(1).optional(),
    graduation_year: z.number().int().optional(),
    academic_masked: z.boolean(),
    pipeline_stage: z.string().min(1),
    unmask_stage: z.string().min(1),

    // Reproducibility & versioning (BR-007)
    cv_snapshot_id: z.string().min(1),
    requirement_version: z.number().int().positive(),
    scoring_policy_version: z.string().min(1),
    evaluation_version: z.number().int().positive(),
    prompt_model_version: z.string().min(1),
    prompt_hash: z.string().min(1),
    reranker_version: z.string().min(1),
    schema_version: z.string().min(1),

    // Lifecycle status
    status: EvaluationStatusSchema,

    // Ranking output (compatibility score != confidence score)
    rank_position: z.number().int().positive(),
    composite_compatibility_score: z.number().min(0).max(100),
    match_tier: MatchTierSchema,
    rank_components_json: RankComponentsSchema,

    // Structured AI narrative (nullable when status === FALLBACK_COMPLETED | PENDING | FAILED)
    executive_summary: z.string().min(1).nullable(),
    dimension_scores_json: z.array(DimensionScoreSchema).max(6),
    strengths_json: z.array(StrengthItemSchema).max(5),
    risks_and_flags_json: RisksAndFlagsSchema,
    proficiency_inferences_json: z.array(ProficiencyInferenceSchema),
    suggested_questions_json: z.array(SuggestedQuestionSchema),

    // Separate reliability metric (FR-EVL-005)
    evaluation_confidence: z.number().min(0).max(1),
    confidence_band: ConfidenceBandSchema,
    low_confidence_alert_flag: z.boolean(),
    confidence_reasons: z.array(z.string()),

    // Blind mode metadata
    blind_mode_applied: z.boolean(),
    blind_policy_version: z.string().min(1),

    // Comparative attributes for DEV-19
    comparative_delta_attributes: z.record(z.string(), z.unknown()).optional(),

    // Human override cache (actual records live in EvaluationOverride)
    human_override_flag: z.boolean(),
    latest_override: LatestOverrideSummarySchema.nullable(),

    // Finalization lock (§12.7)
    locked_at: z.string().datetime().nullable(),
    created_at: z.string().datetime(),

    // Optional fallback CV preview snippet when narrative generation fails (§12.7)
    fallback_cv_preview: z.string().nullable().optional(),

    // Server-computed UI capabilities
    capabilities: EvaluationCapabilitiesSchema.optional(),
  })
  .refine(
    (val) => {
      // If COMPLETED, must have all 6 dimensions and a non-null executive summary
      if (val.status === "COMPLETED") {
        return (
          val.dimension_scores_json.length === 6 &&
          val.executive_summary !== null
        );
      }
      return true;
    },
    {
      message:
        "COMPLETED evaluations must include all 6 rubric dimensions and an executive_summary",
    },
  );
export type CandidateEvaluation = z.infer<typeof CandidateEvaluationSchema>;
