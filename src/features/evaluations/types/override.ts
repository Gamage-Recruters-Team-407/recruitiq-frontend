import { z } from "zod";
import {
  EvaluationStatusSchema,
  EvaluationTriggerSchema,
  MatchTierSchema,
  OverrideRatingSchema,
  SuggestedQuestionStatusSchema,
  UserRoleSchema,
} from "./enums";

export const ReasonCodeSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  description: z.string().min(1),
  requires_commentary: z.boolean().optional(),
  active: z.boolean().optional(),
});
export type ReasonCode = z.infer<typeof ReasonCodeSchema>;

export const ReasonCodesResponseSchema = z.union([
  z.object({
    version: z.string().min(1).optional(),
    items: z.array(ReasonCodeSchema).min(1),
  }),
  z.object({
    version: z.string().min(1).optional(),
    reason_codes: z.array(ReasonCodeSchema).min(1),
  }),
]);
export type ReasonCodesResponse = z.infer<typeof ReasonCodesResponseSchema>;

export function extractReasonCodes(response: ReasonCodesResponse): ReasonCode[] {
  return "items" in response ? response.items : response.reason_codes;
}

export const OverrideRequestSchema = z.object({
  override_rating: OverrideRatingSchema,
  reason_code: z.string().min(1, "Please select a reason code"),
  commentary: z
    .string()
    .max(1000, "Commentary must be 1000 characters or fewer")
    .optional(),
});
export type OverrideRequest = z.infer<typeof OverrideRequestSchema>;

export const EvaluationOverrideRecordSchema = z.object({
  override_id: z.string().min(1),
  evaluation_id: z.string().min(1),
  tenant_id: z.string().min(1),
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
export type EvaluationOverrideRecord = z.infer<
  typeof EvaluationOverrideRecordSchema
>;

export const EvaluationHistoryVersionSchema = z.object({
  evaluation_id: z.string().min(1),
  evaluation_version: z.number().int().positive(),
  trigger: EvaluationTriggerSchema,
  trigger_label: z.string().min(1),
  status: EvaluationStatusSchema,
  composite_compatibility_score: z.number().min(0).max(100),
  match_tier: MatchTierSchema,
  evaluation_confidence: z.number().min(0).max(1),
  cv_snapshot_id: z.string().min(1),
  requirement_version: z.number().int().positive(),
  scoring_policy_version: z.string().min(1),
  prompt_model_version: z.string().min(1),
  created_at: z.string().datetime(),
});
export type EvaluationHistoryVersion = z.infer<
  typeof EvaluationHistoryVersionSchema
>;

export const EvaluationHistoryResponseSchema = z.object({
  evaluation_id: z.string().min(1),
  application_id: z.string().min(1),
  job_id: z.string().min(1),
  job_title: z.string().min(1),
  candidate_label: z.string().min(1),
  full_name: z.string().min(1).optional(),
  blind_mode_applied: z.boolean(),
  versions: z.array(EvaluationHistoryVersionSchema),
  overrides: z.array(EvaluationOverrideRecordSchema),
});
export type EvaluationHistoryResponse = z.infer<
  typeof EvaluationHistoryResponseSchema
>;

export const QuestionActionRequestSchema = z.object({
  status: SuggestedQuestionStatusSchema,
  edited_text: z.string().min(1).max(1000).optional(),
});
export type QuestionActionRequest = z.infer<typeof QuestionActionRequestSchema>;

export const RescoreResponseSchema = z.object({
  job_id: z.string().min(1),
  queued_count: z.number().int().min(0),
  requirement_version: z.number().int().positive(),
  triggered_at: z.string().datetime(),
});
export type RescoreResponse = z.infer<typeof RescoreResponseSchema>;
