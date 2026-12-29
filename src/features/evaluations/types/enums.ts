import { z } from "zod";

export const UserRoleSchema = z.enum([
  "CANDIDATE",
  "RECRUITER",
  "HIRING_MANAGER",
  "INTERVIEWER",
  "COMPANY_ADMIN",
  "SUPER_ADMIN",
]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const EvaluationStatusSchema = z.enum([
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "FALLBACK_COMPLETED",
  "OUTDATED_BENCHMARK",
  "FAILED",
]);
export type EvaluationStatus = z.infer<typeof EvaluationStatusSchema>;

export const MatchTierSchema = z.enum([
  "STRONG_FIT",
  "GOOD_FIT",
  "PARTIAL_FIT",
  "LOW_FIT",
]);
export type MatchTier = z.infer<typeof MatchTierSchema>;

export const ConfidenceBandSchema = z.enum(["HIGH", "MEDIUM", "LOW"]);
export type ConfidenceBand = z.infer<typeof ConfidenceBandSchema>;

export const DimensionKeySchema = z.enum([
  "CORE_TECHNICAL_COMPETENCE",
  "PRACTICAL_EXPERIENCE_DEPTH",
  "SENIORITY_LEADERSHIP_FIT",
  "DOMAIN_INDUSTRY_ALIGNMENT",
  "ACADEMIC_CERTIFICATION_READINESS",
  "CAREER_PROGRESSION_CONSISTENCY",
]);
export type DimensionKey = z.infer<typeof DimensionKeySchema>;

export const DimensionScaleSchema = z.enum(["0_100", "1_5"]);
export type DimensionScale = z.infer<typeof DimensionScaleSchema>;

export const ProficiencyLevelSchema = z.enum([
  "BEGINNER_FAMILIAR",
  "INTERMEDIATE_WORKING",
  "ADVANCED_PROFICIENT",
  "EXPERT_LEAD",
]);
export type ProficiencyLevel = z.infer<typeof ProficiencyLevelSchema>;

export const RecencyTagSchema = z.enum([
  "RECENT_2Y",
  "MID_3_7Y",
  "LEGACY_8Y_PLUS",
  "UNKNOWN",
]);
export type RecencyTag = z.infer<typeof RecencyTagSchema>;

export const SkillEvidenceStatusSchema = z.enum([
  "EVIDENCED",
  "WEAK_EVIDENCE",
  "KEYWORD_ONLY",
  "NOT_EVIDENCED_IN_CV",
  "CONFIRMED_MISSING",
]);
export type SkillEvidenceStatus = z.infer<typeof SkillEvidenceStatusSchema>;

export const SuggestedQuestionStatusSchema = z.enum([
  "SUGGESTED",
  "ADOPTED",
  "EDITED",
  "DISMISSED",
]);
export type SuggestedQuestionStatus = z.infer<
  typeof SuggestedQuestionStatusSchema
>;

export const OverrideRatingSchema = z.enum([
  "STRONG_FIT",
  "GOOD_FIT",
  "HOLD",
  "NOT_SUITABLE",
]);
export type OverrideRating = z.infer<typeof OverrideRatingSchema>;

export const EvidenceMatchTypeSchema = z.enum([
  "EXACT",
  "SEMANTIC",
  "INFERRED",
]);
export type EvidenceMatchType = z.infer<typeof EvidenceMatchTypeSchema>;

export const VerificationFlagCategorySchema = z.enum([
  "OVERLAPPING_DATES",
  "UNEXPLAINED_GAP",
  "UNCONTEXTUALIZED_SKILL",
  "OTHER",
]);
export type VerificationFlagCategory = z.infer<
  typeof VerificationFlagCategorySchema
>;

export const EvaluationTriggerSchema = z.enum([
  "INITIAL",
  "NEW_CV_SNAPSHOT",
  "REQUIREMENT_UPDATED",
  "MANUAL_RESCORE",
]);
export type EvaluationTrigger = z.infer<typeof EvaluationTriggerSchema>;
